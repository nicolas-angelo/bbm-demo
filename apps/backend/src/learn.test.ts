import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { getVimeoVideo, getYouTubeVideoId, videoSource, type Course, type CourseProgress, type CourseSummary } from "@repo/shared/learn";
import { connect } from "@tursodatabase/database";

import { createApp } from "./app";
import { openStore } from "./store";

const authenticate = async (request: Request) => request.headers.get("x-test-user");
const authorizeAdmin = async (userId: string) => userId === "alice";

test("seeds the learning catalog and limits draft access and authoring to admins", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bbm-learning-"));
  const file = join(directory, "learning.sqlite");
  let store = await openStore(file);
  try {
    let app = createApp(store, authenticate, authorizeAdmin);
    const get = (path: string, user: string) => app.request(path, { headers: { "x-test-user": user } });
    const post = (path: string, body: object, user: string) => app.request(path, {
      method: "POST",
      headers: { "content-type": "application/json", "x-test-user": user },
      body: JSON.stringify(body),
    });

    expect((await app.request("/courses")).status).toBe(401);
    const catalog = await get("/courses", "alice");
    expect(catalog.headers.get("cache-control")).toBe("private, no-store");
    const demos = await catalog.json() as CourseSummary[];
    expect(demos.map(({ title, moduleCount }) => [title, moduleCount])).toEqual([
      ["Ignite 2.0", 6],
      ["AI-Enabled Engineering Interviews", 6],
      ["The AI Engineer Accelerator", 7],
    ]);
    for (const summary of demos) {
      expect(summary.canEdit).toBe(false);
      expect(summary.coverImage).toBe(`/courses/covers/${summary.slug}.webp`);
      const course = await (await get(`/courses/${summary.slug}`, "bob")).json() as Course;
      expect(course.modules.map((module) => module.video)).toEqual(
        Array.from({ length: summary.moduleCount }, () => ({ type: "vimeo", url: "https://vimeo.com/1084537" })),
      );
    }

    const courseInput = { title: "A Private Course", description: "My notes and exercises.", categories: ["Coding"], trackIds: ["backend"] };
    expect((await post("/courses", courseInput, "")).status).toBe(401);
    expect((await post("/courses", courseInput, "bob")).status).toBe(403);
    expect((await post("/courses", { ...courseInput, categories: ["Made-up category"] }, "alice")).status).toBe(400);
    const created = await post("/courses", courseInput, "alice");
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ slug: "a-private-course" });
    expect((await get("/courses/a-private-course", "bob")).status).toBe(404);
    expect((await get("/courses/a-private-course", "alice")).status).toBe(404);
    expect((await get("/admin/courses/a-private-course", "bob")).status).toBe(403);
    expect(await (await get("/admin/courses/a-private-course", "alice")).json()).toMatchObject({
      published: false, categories: ["Coding"], trackIds: ["backend"],
    });
    expect(await (await get("/courses", "bob")).json()).toHaveLength(3);
    expect((await post("/courses", { ...courseInput, slug: "new" }, "alice")).status).toBe(400);

    const module = {
      title: "First module",
      description: "Read the notes and watch the recording.",
      video: { type: "asset" as const, url: "https://media.example.com/opaque-resource?signature=example" },
    };
    expect((await post("/courses/a-private-course/modules", module, "bob")).status).toBe(403);
    expect((await post("/courses/missing/modules", module, "alice")).status).toBe(404);
    expect((await post("/courses/a-private-course/modules", { ...module, video: { type: "youtube", url: "https://example.com/watch?v=aqz-KE-bpKQ" } }, "alice")).status).toBe(400);
    expect((await post("/courses/a-private-course/modules", module, "alice")).status).toBe(201);
    expect((await post("/courses/a-private-course/modules", {
      ...module,
      title: "Second module",
      video: { type: "youtube", url: "https://youtu.be/aqz-KE-bpKQ" },
    }, "alice")).status).toBe(201);

    const notes = "## Exercise\n\n<Callout>Save the MDX source.</Callout>\n";
    const putNotes = (path: string, user: string) => app.request(path, {
      method: "PUT",
      headers: { "content-type": "application/json", "x-test-user": user },
      body: JSON.stringify({ body: notes }),
    });
    const notesPath = "/courses/a-private-course/modules/first-module/notes";
    expect((await putNotes(notesPath, "bob")).status).toBe(403);
    expect((await putNotes(notesPath, "alice")).status).toBe(200);

    const rename = (path: string, user: string, details: object) => app.request(path, {
      method: "PUT",
      headers: { "content-type": "application/json", "x-test-user": user },
      body: JSON.stringify(details),
    });
    const courseDetails = "/admin/courses/a-private-course/details";
    const moduleDetails = "/admin/courses/a-private-course/modules/first-module/details";
    expect((await rename(courseDetails, "bob", { title: "Unauthorized", description: "No access." })).status).toBe(403);
    expect((await rename(moduleDetails, "alice", { title: "", description: "Missing title." })).status).toBe(400);
    expect((await rename(courseDetails, "alice", { title: "Updated course", description: "New summary." })).status).toBe(200);
    expect((await rename(moduleDetails, "alice", { title: "Updated module", description: "New lesson summary." })).status).toBe(200);

    await store.close();
    store = await openStore(file);
    app = createApp(store, authenticate, authorizeAdmin);
    const persisted = await (await get("/admin/courses/a-private-course", "alice")).json() as Course;
    expect(persisted).toMatchObject({ slug: "a-private-course", title: "Updated course", description: "New summary.", published: false });
    expect(persisted.modules[0]).toMatchObject({
      title: "Updated module", description: "New lesson summary.", video: module.video, body: notes,
    });
    expect(persisted.canEdit).toBe(true);
    expect(persisted.coverImage).toBeNull();
    expect(persisted.moduleCount).toBe(2);
    expect(persisted.modules.map(({ slug }) => slug)).toEqual(["first-module", "second-module"]);
    expect(persisted.modules[0].video).toEqual(module.video);
    expect(persisted.modules[0].body).toBe(notes);
    expect(await (await get("/courses", "bob")).json()).toHaveLength(3);
  } finally {
    await store.close();
    await rm(directory, { recursive: true, force: true });
  }
});

test("tracks lesson progress by user, resumes incomplete lessons, and persists across restarts", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bbm-learning-progress-"));
  const file = join(directory, "learning.sqlite");
  let store = await openStore(file);
  let app = createApp(store, authenticate, authorizeAdmin);
  const request = (path: string, user: string, method = "GET", body?: object) => app.request(path, {
    method,
    headers: { "content-type": "application/json", "x-test-user": user },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const progress = "/courses/progress/summary";
  const firstLesson = "recruiting-in-the-ai-era";
  const secondLesson = "linkedin-for-humans-and-ai";
  const lesson = (slug: string) => `/courses/ignite-2-0/modules/${slug}/progress`;
  const readProgress = async (user: string): Promise<CourseProgress[]> => (await request(progress, user)).json();

  try {
    expect((await app.request(progress)).status).toBe(401);
    expect(await readProgress("alice")).toEqual([]);
    expect(await (await request(lesson(firstLesson), "alice")).json()).toEqual({ completed: false });
    expect(await (await request(lesson(firstLesson), "alice", "PUT", {})).json()).toEqual({ completed: false });
    expect(await readProgress("alice")).toEqual([]);
    expect(await (await request(lesson(firstLesson), "alice", "PUT", { started: true })).json()).toEqual({ completed: false });
    expect((await readProgress("alice"))[0]).toMatchObject({ completedModules: 0, moduleCount: 6, resumeModuleSlug: firstLesson });
    expect((await request(lesson(firstLesson), "alice", "PUT", { completed: false })).status).toBe(400);
    expect((await request(lesson("unknown"), "alice", "PUT", { completed: true })).status).toBe(404);
    expect(await (await request(lesson(firstLesson), "alice", "PUT", { completed: true })).json()).toEqual({ completed: true });
    expect(await (await request(lesson(firstLesson), "alice")).json()).toEqual({ completed: true });
    expect((await readProgress("alice"))[0]).toMatchObject({ completedModules: 1, resumeModuleSlug: secondLesson });
    expect(await readProgress("bob")).toEqual([]);

    const lastLesson = lesson("your-interview-evidence-kit");
    expect(await (await request(lastLesson, "alice", "PUT", { completed: true })).json()).toEqual({ completed: true });
    expect((await readProgress("alice"))[0]).toMatchObject({ completedModules: 2, resumeModuleSlug: secondLesson });

    expect((await request("/courses", "alice", "POST", { title: "Progress", description: "Private practice.", categories: ["Coding"], trackIds: [] })).status).toBe(201);
    expect((await request("/courses/progress/modules", "alice", "POST", {
      title: "Draft", description: "Private lesson.", video: { type: "vimeo", url: "https://vimeo.com/1084537" },
    })).status).toBe(201);
    expect((await request("/courses/progress", "alice")).status).toBe(404);
    expect((await request("/courses/progress/modules/draft/progress", "bob", "PUT", {})).status).toBe(404);
    const publication = "/admin/courses/progress/publication";
    expect((await request(publication, "bob", "PUT", { published: true })).status).toBe(403);
    expect((await request(publication, "alice", "PUT", { published: true })).status).toBe(200);
    expect((await request("/courses/progress", "bob")).status).toBe(200);
    expect((await request("/admin/courses/progress/taxonomy", "alice", "PUT", { categories: ["System design"], trackIds: ["backend"] })).status).toBe(200);
    expect(await (await request("/courses/progress", "bob")).json()).toMatchObject({ published: true, categories: ["System design"], trackIds: ["backend"] });
    expect(await (await request("/courses/progress/modules/draft/progress", "alice", "PUT", { completed: true })).json()).toEqual({ completed: true });
    expect((await readProgress("alice")).map(({ slug }) => slug)).toEqual(["progress", "ignite-2-0"]);
    expect((await readProgress("alice"))[0]).toMatchObject({ moduleCount: 1, completedModules: 1, resumeModuleSlug: "draft" });
    expect(await readProgress("bob")).toEqual([]);
    expect((await request(publication, "alice", "PUT", { published: false })).status).toBe(200);
    expect((await request("/courses/progress", "alice")).status).toBe(404);
    expect((await readProgress("alice")).map(({ slug }) => slug)).toEqual(["ignite-2-0"]);

    await store.close();
    const legacy = await connect(file);
    try {
      await legacy.exec(`INSERT INTO course_module_progress (user_id, course_id, module_slug, completed, activity_order)
        SELECT 'legacy', id, 'draft', 0, 2 FROM courses WHERE slug = 'progress'
        UNION ALL SELECT 'legacy', id, 'recruiting-in-the-ai-era', 1, 1 FROM courses WHERE slug = 'ignite-2-0'`);
    } finally {
      await legacy.close();
    }
    store = await openStore(file);
    app = createApp(store, authenticate, authorizeAdmin);
    expect((await request("/courses/progress", "alice")).status).toBe(404);
    expect((await request(publication, "alice", "PUT", { published: true })).status).toBe(200);
    expect((await readProgress("alice")).map(({ slug, completedModules }) => [slug, completedModules])).toEqual([
      ["progress", 1], ["ignite-2-0", 2],
    ]);
    expect(await readProgress("bob")).toEqual([]);
    expect((await readProgress("legacy")).map(({ slug, completedModules }) => [slug, completedModules])).toEqual([
      ["ignite-2-0", 1],
    ]);
  } finally {
    await store.close();
    await rm(directory, { recursive: true, force: true });
  }
});

test("replaces old demo courses in an existing database and keeps authored courses", async () => {
  const directory = await mkdtemp(join(tmpdir(), "bbm-learning-upgrade-"));
  const file = join(directory, "learning.sqlite");
  try {
    const db = await connect(file);
    try {
      await db.exec(`CREATE TABLE courses (
        id INTEGER PRIMARY KEY, owner_id TEXT, slug TEXT NOT NULL UNIQUE,
        title TEXT NOT NULL, description TEXT NOT NULL, category TEXT NOT NULL
      );
      INSERT INTO courses (owner_id, slug, title, description, category) VALUES
        (NULL, 'frontend-foundations', 'Frontend Foundations', 'Old demo', 'Demo'),
        ('alice', 'interview-playbook', 'My Interview Playbook', 'Private notes', 'Interviewing');`);
    } finally {
      await db.close();
    }

    const store = await openStore(file);
    try {
      expect(await store.readCourse("frontend-foundations")).toBeNull();
      expect(await store.readCourse("interview-playbook")).toBeNull();
      expect(await store.readCourse("interview-playbook", true)).toMatchObject({ title: "My Interview Playbook", published: false });
      expect((await store.readCourse("ignite-2-0"))?.coverImage).toBe("/courses/covers/ignite-2-0.webp");
      expect(await store.listCourses(true)).toHaveLength(4);
      expect(await store.listCourses()).toHaveLength(3);
    } finally {
      await store.close();
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("validates configured hosts and preserves Vimeo unlisted hashes", () => {
  expect(getVimeoVideo("https://vimeo.com/1084537/12ab34cd")).toEqual({ id: "1084537", hash: "12ab34cd" });
  expect(getVimeoVideo("https://player.vimeo.com/video/1084537?h=12ab34cd")).toEqual({ id: "1084537", hash: "12ab34cd" });
  expect(getVimeoVideo("https://vimeo.com.example.com/1084537")).toBeNull();
  expect(getYouTubeVideoId("https://www.youtube.com/watch?v=aqz-KE-bpKQ")).toBe("aqz-KE-bpKQ");
  expect(getYouTubeVideoId("https://youtu.be/aqz-KE-bpKQ")).toBe("aqz-KE-bpKQ");
  expect(videoSource.safeParse({ type: "asset", url: "http://media.example.com/clip.mp4" }).success).toBe(false);
  expect(videoSource.safeParse({ type: "asset", url: "https://user:pass@media.example.com/clip.mp4" }).success).toBe(false);
});
