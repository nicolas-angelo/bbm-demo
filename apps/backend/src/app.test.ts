import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import type { Application, NewApplication, NewInterview } from "@bbm/tracker";
import { connect } from "@tursodatabase/database";

import { createApp } from "./app";
import { openStore } from "./store";

const sample: NewApplication = {
  id: crypto.randomUUID(),
  postingId: "example-posting",
  company: "Example Engineering",
  role: "Backend Engineer",
  jobUrl: "https://example.com/job",
  stage: "saved",
  appliedOn: null,
  nextAction: "Follow up with recruiter",
  followUpOn: "2027-01-12",
  recruiterName: "Example Recruiter",
  recruiterEmail: "recruiter@example.com",
  notes: "Private note",
};

test("the tracker persists data, prevents duplicates, and isolates each user's reads and writes", async () => {
  const dir = await mkdtemp(join(tmpdir(), "bbm-tracker-"));
  const file = join(dir, "tracker.sqlite");
  let store = await openStore(file);
  const requestFor = () => {
    const app = createApp(store, async (request) => request.headers.get("x-test-user"));
    return (path: string, user?: string, method = "GET", body?: object) => app.request(path, {
      method,
      headers: { "Content-Type": "application/json", ...(user ? { "x-test-user": user } : {}) },
      body: body && JSON.stringify(body),
    });
  };
  try {
    const request = requestFor();
    const path = `/applications/${sample.id}`;
    expect((await request("/applications")).status).toBe(401);
    expect((await request("/applications", "alice", "POST", sample)).status).toBe(201);
    const duplicate = await request("/applications", "alice", "POST", { ...sample, id: crypto.randomUUID() });
    expect(await duplicate.json()).toEqual({ id: sample.id });
    expect(await (await request("/applications", "bob")).json()).toEqual([]);
    expect((await request(path, "bob")).status).toBe(404);

    // Reopen an existing tracker database from before the website field was added.
    await store.close();
    const legacy = await connect(file);
    try {
      await legacy.exec("ALTER TABLE applications DROP COLUMN company_website");
    } finally {
      await legacy.close();
    }
    store = await openStore(file);
    const migrated = requestFor();
    expect((await (await migrated(path, "alice")).json()).companyWebsite).toBeNull();
    const { id, postingId, ...fields } = sample;
    const updated = { ...fields, stage: "interviewing", companyWebsite: "example.com/team" };
    expect((await migrated(path, "alice", "PUT", { ...updated, companyWebsite: "https://:" })).status).toBe(400);
    expect((await migrated(path, "alice", "PUT", { ...updated, companyWebsite: "https://user:pass@example.com" })).status).toBe(400);
    expect((await migrated(path, "bob", "PUT", updated)).status).toBe(404);
    expect((await migrated(path, "alice", "PUT", updated)).status).toBe(200);
    const round: NewInterview = { id: crypto.randomUUID(), name: "Technical round", kind: "coding", scheduledOn: "2027-01-15", notes: "Practice arrays" };
    expect((await migrated(`${path}/interviews`, "bob", "POST", round)).status).toBe(404);
    expect((await migrated(`${path}/interviews`, "alice", "POST", round)).status).toBe(201);
    const { id: roundId, ...roundFields } = round;
    expect((await migrated(`${path}/interviews/${roundId}`, "bob", "PUT", roundFields)).status).toBe(404);
    expect((await migrated(`${path}/interviews/${roundId}`, "alice", "PUT", { ...roundFields, notes: "Updated feedback" })).status).toBe(200);
    await store.close();
    store = await openStore(file);

    const afterRestart = requestFor();
    const response = await afterRestart(path, "alice");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    const application = await response.json() as Application;
    expect(application.notes).toBe("Private note");
    expect(application.companyWebsite).toBe("https://example.com/team");
    expect((await (await afterRestart("/applications", "alice")).json())[0].companyWebsite).toBe(application.companyWebsite);
    expect(application.history.map((event) => event.stage)).toEqual(["interviewing", "saved"]);
    expect(application.interviews).toEqual([{ ...round, notes: "Updated feedback" }]);
    expect(await (await afterRestart("/applications/follow-up", "bob")).json()).toBeNull();
    expect((await (await afterRestart("/applications/follow-up", "alice")).json()).id).toBe(id);
    expect((await afterRestart(path, "alice", "PUT", { ...fields, stage: "rejected" })).status).toBe(200);
    expect((await (await afterRestart(path, "alice")).json()).companyWebsite).toBe(application.companyWebsite);
    expect((await afterRestart(path, "alice", "PUT", { ...fields, stage: "rejected", companyWebsite: null })).status).toBe(200);
    expect((await (await afterRestart(path, "alice")).json()).companyWebsite).toBeNull();
    expect(await (await afterRestart("/applications/follow-up", "alice")).json()).toBeNull();
  } finally {
    await store.close();
    await rm(dir, { recursive: true, force: true });
  }
});
