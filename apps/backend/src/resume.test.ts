import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { blankResume, mergeLinkedInProfile } from "@repo/shared/resume";

import { createApp } from "./app";
import { openStore } from "./store";

test("resumes require authentication, persist per account, and validate updates", async () => {
  const dir = await mkdtemp(join(tmpdir(), "bbm-resume-"));
  const file = join(dir, "resume.sqlite");
  let store = await openStore(file);

  function request(user?: string, body?: object) {
    const app = createApp(store, async (request) => request.headers.get("x-test-user"));
    return app.request("/resume", {
      method: body ? "PUT" : "GET",
      headers: { "Content-Type": "application/json", ...(user ? { "x-test-user": user } : {}) },
      body: body && JSON.stringify(body),
    });
  }

  try {
    const first = { ...blankResume, fullName: "Alice Example", bio: "My edited bio" };
    const second = { ...blankResume, fullName: "Bob Example" };
    expect((await request()).status).toBe(401);
    expect((await request(undefined, first)).status).toBe(401);
    expect(await (await request("alice")).json()).toBeNull();
    expect((await request("alice", first)).status).toBe(200);
    expect(await (await request("bob")).json()).toBeNull();
    expect((await request("bob", second)).status).toBe(200);
    expect((await request("alice", { ...first, email: "bad email" })).status).toBe(400);

    await store.close();
    store = await openStore(file);
    const saved = await request("alice");
    expect(saved.headers.get("cache-control")).toBe("private, no-store");
    expect(await saved.json()).toEqual(first);
    expect(await (await request("bob")).json()).toEqual(second);
    const updated = { ...first, headline: "Staff engineer" };
    expect((await request("alice", updated)).status).toBe(200);
    expect(await (await request("alice")).json()).toEqual(updated);
  } finally {
    await store.close();
    await rm(dir, { recursive: true, force: true });
  }
});

test("partial LinkedIn syncs retain manually entered fields and merge matching positions", () => {
  const manual = { id: "manual", title: "Developer", company: "Acme", location: "", startMonth: "", endMonth: "", description: "" };
  const imported = { ...manual, id: "linkedin:1", title: "Software engineer", description: "My edits" };
  const resume = { ...blankResume, bio: "Edited bio", positions: [manual, imported] };
  expect(mergeLinkedInProfile(resume, { fullName: "Alice" })).toEqual({ ...resume, fullName: "Alice" });
  expect(mergeLinkedInProfile(resume, {
    positions: [{ ...imported, title: "Staff engineer", description: "" }],
  }).positions).toEqual([manual, { ...imported, title: "Staff engineer" }]);
});
