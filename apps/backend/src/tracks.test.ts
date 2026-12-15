import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { connect } from "@tursodatabase/database";
import { createApp } from "./app";
import { openStore } from "./store";

const profile = {
  identity: "frontend", experience: "mid", proficiency: "regular",
  languages: ["typescript"], frameworks: ["react"], interests: ["security"], goals: ["job"],
};

test("personalization validates selections, isolates profiles and blends roles with interests", async () => {
  const store = await openStore(":memory:");
  try {
    const app = createApp(store, async request => request.headers.get("user"));
    const request = (path: string, user: string, input?: object) => app.request("/tracks/" + path, {
      headers: { user, "content-type": "application/json" },
      method: input ? "PUT" : "GET", body: JSON.stringify(input),
    });
    expect((await request("options", "")).status).toBe(401);
    expect((await request("content/jobs", "")).status).toBe(401);
    expect((await request("profile", "a", profile)).status).toBe(200);
    for (const invalid of [{ identity: "unknown" }, { languages: ["react"] }, { frameworks: ["no-framework", "react"] }]) {
      expect((await request("profile", "a", { ...profile, ...invalid })).status).toBe(400);
    }
    expect(await (await request("profile", "a")).json()).toEqual(profile);
    expect(await (await request("profile", "b")).json()).toBeNull();
    const jobs = await (await request("content/jobs?limit=3", "a")).json();
    expect(jobs).toHaveLength(3);
    expect(jobs[0].id).toBe("daybreak-frontend-ai");
    expect(jobs[2].reasons).toContain("interest:security");
    expect((await (await request("jobs/" + jobs[0].id, "a")).json()).company).toBe(jobs[0].company);
    expect((await request("jobs/missing", "a")).status).toBe(404);
    expect((await request("content/jobs?limit=-1", "a")).status).toBe(400);
    expect((await (await request("content/jobs?mode=all", "a")).json()).length).toBeGreaterThan(3);
    const articles = await (await request("content/articles", "a")).json();
    expect(articles.length).toBeGreaterThan(3);
    expect((await request("articles/" + articles[0].id, "a")).status).toBe(200);
    const prompts = await (await request("content/interviews", "a")).json();
    await request("profile", "a", { ...profile, identity: "platform", interests: [], goals: [] });
    expect((await (await request("content/interviews", "a")).json())[0].id).not.toBe(prompts[0].id);
    expect((await store.profile("a"))?.interests).toEqual([]);
    await store.createCourse("a", { title: "Private", description: "Notes", category: "Test" });
    const courses = (user: string) => store.discover(user, { kind: "courses", mode: "all" });
    expect((await courses("a")).map(item => item.title)).toContain("Private");
    expect((await courses("b")).map(item => item.title)).not.toContain("Private");
  } finally {
    await store.close();
  }
});

test("removing a track retires only orphaned content and survives reopening", async () => {
  const dir = await mkdtemp(join(tmpdir(), "bbm-tracks-"));
  const file = join(dir, "tracks.sqlite");
  try {
    const store = await openStore(file);
    await store.saveProfile("a", { ...profile, identity: "backend" });
    await store.close();
    const db = await connect(file);
    try {
      await db.exec(`PRAGMA foreign_keys=ON;
        DELETE FROM content_tracks WHERE track_id='fullstack'
          AND content_id = (SELECT id FROM content WHERE slug='fieldwork-labs-backend-engineer');
        DELETE FROM tracks WHERE id='backend';
        UPDATE courses SET title='Edited demo' WHERE slug='ignite-2-0';`);
    } finally {
      await db.close();
    }
    const reopened = await openStore(file);
    try {
      expect((await reopened.readCourse("a", "ignite-2-0"))?.title).toBe("Edited demo");
      expect((await reopened.profile("a"))?.identity).toBe("");
      expect((await reopened.options()).identity.map(item => item.id)).not.toContain("backend");
      expect(await reopened.readItem("jobs", "fieldwork-labs-backend-engineer")).toBeNull();
      expect(await reopened.readItem("jobs", "common-thread-senior-platform-engineer")).toBeTruthy();
      expect(await reopened.readItem("jobs", "studio-north-junior-engineer")).toBeTruthy();
    } finally {
      await reopened.close();
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
