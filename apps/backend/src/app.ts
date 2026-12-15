import { applicationFields, interviewFields, newApplication, newInterview } from "@bbm/tracker";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";

import type { TrackerStore } from "./store";

export function createApp(store: TrackerStore, authenticate: (request: Request) => Promise<string | null>) {
  const app = new Hono<{ Variables: { userId: string } }>();
  app.get("/healthz", (c) => c.json({ ok: true }));
  app.use("/applications/*", async (c, next) => {
    c.header("Cache-Control", "private, no-store");
    const userId = await authenticate(c.req.raw);
    if (!userId) return c.json({ error: "Sign in to access your applications." }, 401);
    c.set("userId", userId);
    await next();
  });
  app.use("/applications/*", bodyLimit({ maxSize: 64 * 1024 }));
  app.onError((error, c) => {
    console.error("Tracker request failed", error);
    return c.json({ error: "The application tracker is temporarily unavailable." }, 500);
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
