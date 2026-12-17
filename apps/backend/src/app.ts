import { applicationFields, interviewFields, newApplication, newInterview } from "@repo/shared";
import { coursePublication, courseTaxonomy, learningDetails, learningSlug, moduleNotesUpdate, moduleProgressUpdate, newCourse, newCourseModule } from "@repo/shared/learn";
import { contentQuery, interviewCategories, interviewPlacement, optionFields, optionGroup, optionKey, profileSchema } from "@repo/shared/tracks";
import { Hono, type MiddlewareHandler } from "hono";
import { bodyLimit } from "hono/body-limit";

import type { TrackerStore } from "./store";

type ApiEnv = { Variables: { userId: string } };

export function createApp(
  store: TrackerStore,
  authenticate: (request: Request) => Promise<string | null>,
  authorizeAdmin: (userId: string) => Promise<boolean> = async () => false,
) {
  const app = new Hono<ApiEnv>();
  app.get("/healthz", (c) => c.json({ ok: true }));
  const requireUser: MiddlewareHandler<ApiEnv> = async (c, next) => {
    c.header("Cache-Control", "private, no-store");
    const userId = await authenticate(c.req.raw);
    if (!userId) {
      const area = c.req.path.startsWith("/admin/") ? "the admin workspace"
        : c.req.path.startsWith("/tracks/") ? "personalization"
        : c.req.path.startsWith("/courses") ? "courses"
        : "your applications";
      return c.json({ error: `Sign in to access ${area}.` }, 401);
    }
    c.set("userId", userId);
    await next();
  };
  const requireAdmin: MiddlewareHandler<ApiEnv> = async (c, next) => {
    if (!(await authorizeAdmin(c.get("userId")))) return c.json({ error: "Admin access is required." }, 403);
    await next();
  };
  app.use("/applications/*", requireUser, bodyLimit({ maxSize: 64 * 1024 }));
  app.use("/courses/*", requireUser, bodyLimit({ maxSize: 160 * 1024 }));
  app.use("/tracks/*", requireUser, bodyLimit({ maxSize: 32 * 1024 }));
  app.use("/admin/*", requireUser, requireAdmin, bodyLimit({ maxSize: 32 * 1024 }));
  app.onError((error, c) => {
    if (c.req.path.startsWith("/tracks/")) {
      console.error("Tracks request failed", error);
      return c.json({ error: "Personalization is temporarily unavailable." }, 500);
    }
    if (c.req.path.startsWith("/courses")) {
      console.error("Courses request failed", error);
      return c.json({ error: "Courses are temporarily unavailable." }, 500);
    }
    if (c.req.path.startsWith("/admin/")) {
      console.error("Admin request failed", error);
      return c.json({ error: "Admin data is temporarily unavailable." }, 500);
    }
    console.error("Tracker request failed", error);
    return c.json({ error: "The application tracker is temporarily unavailable." }, 500);
  });

  app.get("/admin/tracks/options", async (c) => c.json(await store.managedOptions()));
  app.get("/admin/interviews/categories", async (c) => c.json(await store.listInterviewCategories()));
  app.get("/admin/interviews/options", async (c) => c.json(await store.interviewPlacementOptions()));
  app.put("/admin/interviews/:slug/placement", async (c) => {
    const slug = learningSlug.safeParse(c.req.param("slug"));
    const placement = interviewPlacement.safeParse(await c.req.json().catch(() => null));
    if (!slug.success) return c.json({ error: "Interview prompt not found." }, 404);
    if (!placement.success) return c.json({ error: "Choose valid categories and a recommendation audience." }, 400);
    const result = await store.replaceInterviewCategories(slug.data, placement.data.categories, placement.data.audience);
    if (result === "not-found") return c.json({ error: "Interview prompt not found." }, 404);
    if (result === "disabled-category") return c.json({ error: "An archived category cannot be assigned." }, 400);
    if (result === "invalid-tracks") return c.json({ error: "Choose from the available tracks." }, 400);
    return c.json({ ok: true });
  });
  app.put("/admin/interviews/:slug/categories", async (c) => {
    const slug = learningSlug.safeParse(c.req.param("slug"));
    const categories = interviewCategories.safeParse(await c.req.json().catch(() => null));
    if (!slug.success || !categories.success) return c.json({ error: "Choose up to 20 distinct categories." }, 400);
    const result = await store.replaceInterviewCategories(slug.data, categories.data);
    if (result === "not-found") return c.json({ error: "Interview prompt not found." }, 404);
    if (result === "disabled-category") return c.json({ error: "An archived category cannot be assigned." }, 400);
    return c.json({ ok: true });
  });
  app.post("/admin/tracks/options/:group", async (c) => {
    const group = optionGroup.safeParse(c.req.param("group"));
    const input = optionFields.safeParse(await c.req.json().catch(() => null));
    if (!group.success || !input.success) return c.json({ error: "Choose a valid group and name." }, 400);
    if (!(await store.createOption(group.data, input.data))) {
      return c.json({ error: "That name is already in use or reserved." }, 409);
    }
    return c.json({ ok: true }, 201);
  });
  app.put("/admin/tracks/options/:group/:id", async (c) => {
    const group = optionGroup.safeParse(c.req.param("group"));
    const id = optionKey.safeParse(c.req.param("id"));
    const input = optionFields.safeParse(await c.req.json().catch(() => null));
    if (!group.success || !id.success || !input.success) return c.json({ error: "Choose a valid option and name." }, 400);
    if (!(await store.updateOption(group.data, id.data, input.data))) {
      return c.json({ error: "That option is unavailable or the name is already in use." }, 409);
    }
    return c.json({ ok: true });
  });

  app.get("/tracks/content/:kind", async (c) => {
    const query = contentQuery.safeParse({ ...c.req.query(), kind: c.req.param("kind") });
    if (!query.success) return c.json({ error: "Invalid content request." }, 400);
    return c.json(await store.discover(c.get("userId"), query.data));
  });
  for (const kind of ["articles", "jobs"] as const) {
    app.get(`/tracks/${kind}/:id`, async (c) => {
      const item = await store.readItem(kind, c.req.param("id"));
      return item ? c.json(item) : c.json({ error: "Item unavailable." }, 404);
    });
  }

  app.get("/tracks/options", async (c) => c.json(await store.options()));
  app.get("/tracks/profile", async (c) => c.json(await store.profile(c.get("userId"))));
  app.put("/tracks/profile", async (c) => {
    const input = profileSchema.safeParse(await c.req.json().catch(() => null));
    if (!input.success || !await store.saveProfile(c.get("userId"), input.data)) {
      return c.json({ error: "Check your selections and choose from the available options." }, 400);
    }
    return c.json({ ok: true });
  });

  app.get("/admin/course-options", async (c) => c.json(await store.courseOptions()));
  app.get("/admin/courses", async (c) => c.json(await store.listCourses(true)));
  app.get("/admin/courses/:slug", async (c) => {
    const slug = learningSlug.safeParse(c.req.param("slug"));
    const course = slug.success ? await store.readCourse(slug.data, true) : null;
    return course ? c.json(course) : c.json({ error: "Course not found." }, 404);
  });
  app.put("/admin/courses/:slug/details", async (c) => {
    const slug = learningSlug.safeParse(c.req.param("slug"));
    const details = learningDetails.safeParse(await c.req.json().catch(() => null));
    if (!slug.success) return c.json({ error: "Course not found." }, 404);
    if (!details.success) return c.json({ error: "Check the title and description." }, 400);
    const updated = await store.updateCourseDetails(slug.data, details.data);
    return updated ? c.json({ ok: true }) : c.json({ error: "Course not found." }, 404);
  });
  app.put("/admin/courses/:slug/modules/:moduleSlug/details", async (c) => {
    const course = learningSlug.safeParse(c.req.param("slug"));
    const lesson = learningSlug.safeParse(c.req.param("moduleSlug"));
    const details = learningDetails.safeParse(await c.req.json().catch(() => null));
    if (!course.success || !lesson.success) return c.json({ error: "Module not found." }, 404);
    if (!details.success) return c.json({ error: "Check the title and description." }, 400);
    const updated = await store.updateModuleDetails(course.data, lesson.data, details.data);
    return updated ? c.json({ ok: true }) : c.json({ error: "Module not found." }, 404);
  });
  app.put("/admin/courses/:slug/taxonomy", async (c) => {
    const slug = learningSlug.safeParse(c.req.param("slug"));
    const input = courseTaxonomy.safeParse(await c.req.json().catch(() => null));
    if (!slug.success || !input.success) return c.json({ error: "Choose valid categories and tracks." }, 400);
    const result = await store.updateCourseTaxonomy(slug.data, input.data);
    if (result === "not-found") return c.json({ error: "Course not found." }, 404);
    if (result === "invalid-taxonomy") return c.json({ error: "Choose categories and tracks from the available options." }, 400);
    return c.json({ ok: true });
  });
  app.put("/admin/courses/:slug/publication", async (c) => {
    const slug = learningSlug.safeParse(c.req.param("slug"));
    const input = coursePublication.safeParse(await c.req.json().catch(() => null));
    if (!slug.success || !input.success) return c.json({ error: "Choose a valid publication status." }, 400);
    if (!(await store.setCoursePublished(slug.data, input.data.published))) return c.json({ error: "Course not found." }, 404);
    return c.json({ ok: true });
  });

  app.get("/courses", async (c) => c.json(await store.listCourses()));
  app.get("/courses/progress/summary", async (c) => c.json(await store.listCourseProgress(c.get("userId"))));

  app.get("/courses/:slug", async (c) => {
    const slug = learningSlug.safeParse(c.req.param("slug"));
    const course = slug.success ? await store.readCourse(slug.data) : null;
    return course ? c.json(course) : c.json({ error: "Course not found." }, 404);
  });

  app.post("/courses", requireAdmin, async (c) => {
    const input = newCourse.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "Check the course title, description, category, and slug." }, 400);
    const created = await store.createCourse(c.get("userId"), input.data);
    if (created.status === "invalid-taxonomy") return c.json({ error: "Choose categories and tracks from the available options." }, 400);
    return created.status === "created"
      ? c.json({ slug: created.slug }, 201)
      : c.json({ error: "That course slug is already taken." }, 409);
  });

  app.post("/courses/:courseSlug/modules", requireAdmin, async (c) => {
    const slug = learningSlug.safeParse(c.req.param("courseSlug"));
    if (!slug.success) return c.json({ error: "Course not found." }, 404);
    const input = newCourseModule.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "Check the module title, description, duration, and video URL." }, 400);
    const created = await store.createCourseModule(slug.data, input.data);
    if (created.status === "not-found") return c.json({ error: "Course not found." }, 404);
    return created.status === "created"
      ? c.json({ slug: created.slug }, 201)
      : c.json({ error: "That module slug is already taken." }, 409);
  });

  app.put("/courses/:courseSlug/modules/:moduleSlug/notes", requireAdmin, async (c) => {
    const course = learningSlug.safeParse(c.req.param("courseSlug"));
    const module = learningSlug.safeParse(c.req.param("moduleSlug"));
    if (!course.success || !module.success) return c.json({ error: "Module not found." }, 404);
    const notes = moduleNotesUpdate.safeParse(await c.req.json().catch(() => null));
    if (!notes.success) return c.json({ error: "Lesson notes must be 20,000 characters or fewer." }, 400);
    const saved = await store.updateModuleNotes(course.data, module.data, notes.data.body);
    return saved ? c.json({ ok: true }) : c.json({ error: "Module not found." }, 404);
  });

  app.on(["GET", "PUT"], "/courses/:courseSlug/modules/:moduleSlug/progress", async (c) => {
    const course = learningSlug.safeParse(c.req.param("courseSlug"));
    const module = learningSlug.safeParse(c.req.param("moduleSlug"));
    if (!course.success || !module.success) return c.json({ error: "Module not found." }, 404);
    const input = moduleProgressUpdate.safeParse(c.req.method === "GET" ? {} : await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "Invalid lesson progress." }, 400);
    const user = c.get("userId");
    const { completed, started } = input.data;
    const progress = started || completed
      ? await store.updateModuleProgress(user, course.data, module.data, completed === true)
      : await store.getModuleProgress(user, course.data, module.data);
    return progress ? c.json(progress) : c.json({ error: "Module not found." }, 404);
  });

  app.get("/applications", async (c) => c.json(await store.list(c.get("userId"))));
  app.get("/applications/follow-up", async (c) => c.json(await store.followUp(c.get("userId"))));
  app.get("/applications/:id", async (c) => {
    const found = await store.read(c.get("userId"), c.req.param("id"));
    return found ? c.json(found) : c.json({ error: "Application not found." }, 404);
  });

  app.post("/applications", async (c) => {
    const input = newApplication.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "Check the company, role, dates, email, and job link." }, 400);
    const id = await store.create(c.get("userId"), input.data);
    return id ? c.json({ id }, 201) : c.json({ error: "The application could not be saved." }, 409);
  });

  app.put("/applications/:id", async (c) => {
    const input = applicationFields.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "Check the company, role, dates, email, and job link." }, 400);
    const updated = await store.update(c.get("userId"), c.req.param("id"), input.data);
    return updated ? c.json({ ok: true }) : c.json({ error: "Application not found." }, 404);
  });

  app.post("/applications/:id/interviews", async (c) => {
    const input = newInterview.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "Check the interview name, type, and date." }, 400);
    const added = await store.addInterview(c.get("userId"), c.req.param("id"), input.data);
    return added ? c.json({ ok: true }, 201) : c.json({ error: "Application not found." }, 404);
  });

  app.put("/applications/:id/interviews/:interviewId", async (c) => {
    const input = interviewFields.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "Check the interview name, type, and date." }, 400);
    const updated = await store.updateInterview(c.get("userId"), c.req.param("id"), c.req.param("interviewId"), input.data);
    return updated ? c.json({ ok: true }) : c.json({ error: "Interview not found." }, 404);
  });
  return app;
}
