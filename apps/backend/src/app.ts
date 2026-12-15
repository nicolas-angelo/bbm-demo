import { applicationFields, interviewFields, newApplication, newInterview } from "@bbm/tracker";
import { resumeFields } from "@bbm/tracker/resume";
import { Hono, type MiddlewareHandler } from "hono";
import { bodyLimit } from "hono/body-limit";

import type { TrackerStore } from "./store";

type ApiEnv = { Variables: { userId: string } };

export function createApp(store: TrackerStore, authenticate: (request: Request) => Promise<string | null>) {
  const app = new Hono<ApiEnv>();
  app.get("/healthz", (c) => c.json({ ok: true }));
  const requireUser: MiddlewareHandler<ApiEnv> = async (c, next) => {
    c.header("Cache-Control", "private, no-store");
    const userId = await authenticate(c.req.raw);
    if (!userId) {
      return c.json({ error: c.req.path === "/resume" ? "Sign in to access your resume." : "Sign in to access your applications." }, 401);
    }
    c.set("userId", userId);
    await next();
  };
  app.use("/applications/*", requireUser, bodyLimit({ maxSize: 64 * 1024 }));
  app.use("/resume", requireUser, bodyLimit({ maxSize: 2 * 1024 * 1024 }));
  app.onError((error, c) => {
    if (c.req.path === "/resume") {
      console.error("Resume request failed", error);
      return c.json({ error: "Resume Builder is temporarily unavailable." }, 500);
    }
    console.error("Tracker request failed", error);
    return c.json({ error: "The application tracker is temporarily unavailable." }, 500);
  });

  app.get("/resume", async (c) => c.json(await store.readResume(c.get("userId"))));
  app.put("/resume", async (c) => {
    const input = resumeFields.safeParse(await c.req.json().catch(() => null));
    if (!input.success) return c.json({ error: "Check the resume email, dates, and field lengths." }, 400);
    await store.saveResume(c.get("userId"), input.data);
    return c.json({ ok: true });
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
