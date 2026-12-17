import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ManagedOptions, Prompt } from "@repo/shared/tracks";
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
    const app = createApp(store, async request => request.headers.get("user"), async user => user === "admin");
    const adminOptions = "/admin/tracks/options";
    expect((await app.request(adminOptions)).status).toBe(401);
    expect((await app.request(adminOptions, { headers: { user: "a" } })).status).toBe(403);
    const adminResponse = await app.request(adminOptions, { headers: { user: "admin" } });
    expect(adminResponse.status).toBe(200);
    expect(adminResponse.headers.get("cache-control")).toBe("private, no-store");
    const options = await adminResponse.json() as ManagedOptions;
    expect(options.languages).toContainEqual({ id: "typescript", label: "TypeScript", enabled: true });
    const writeOption = (path: string, method: string, body: object, user = "admin") =>
      app.request(`${adminOptions}/${path}`, {
        method, headers: { user, "content-type": "application/json" }, body: JSON.stringify(body),
      });
    expect((await writeOption("languages", "POST", { label: "Zig", enabled: true }, "a")).status).toBe(403);
    expect((await writeOption("languages", "POST", { label: "Zig", enabled: true })).status).toBe(201);
    expect((await writeOption("languages", "POST", { label: "ZIG", enabled: true })).status).toBe(409);
    expect((await writeOption("frameworks", "POST", { label: "No framework", enabled: true })).status).toBe(409);
    expect((await writeOption("frameworks", "POST", { label: "PostgreSQL", enabled: true })).status).toBe(201);
    expect((await writeOption("goals", "POST", { label: "Try Zig", enabled: true })).status).toBe(201);
    expect(await store.saveProfile("zig-user", { ...profile, languages: ["zig"], goals: ["try-zig"] })).toBe(true);
    expect((await writeOption("languages/zig", "PUT", { label: "Zig Lang", enabled: true })).status).toBe(200);
    expect((await store.options()).languages).toContainEqual({ id: "zig", label: "Zig Lang" });
    expect((await store.profile("zig-user"))?.languages).toEqual(["zig"]);
    expect((await writeOption("goals/try-zig", "PUT", { label: "Try Zig", enabled: false })).status).toBe(200);
    expect((await store.options()).goals.some(goal => goal.id === "try-zig")).toBe(false);
    expect((await store.profile("zig-user"))?.goals).toEqual([]);
    expect((await writeOption("goals/try-zig", "PUT", { label: "Try Zig", enabled: true })).status).toBe(200);
    expect((await store.profile("zig-user"))?.goals).toEqual(["try-zig"]);
    const request = (path: string, user: string, input?: object) => app.request("/tracks/" + path, {
      headers: { user, "content-type": "application/json" },
      method: input ? "PUT" : "GET", body: JSON.stringify(input),
    });
    const interviewSlug = "design-streaming-reply-ui";
    const categoriesPath = `/admin/interviews/${interviewSlug}/categories`;
    const categoriesOfPrompt = async () => {
      const prompts = await (await request("content/interviews?mode=all", "a")).json() as Prompt[];
      return prompts.find(prompt => prompt.id === interviewSlug);
    };
    const saveCategories = (user: string, names: string[], path = categoriesPath) => app.request(path, {
      method: "PUT", headers: { user, "content-type": "application/json" }, body: JSON.stringify(names),
    });
    expect((await categoriesOfPrompt())?.categories).toEqual(["Frontend", "AI interfaces"]);
    expect((await saveCategories("", ["Coding"])).status).toBe(401);
    expect((await saveCategories("a", ["Coding"])).status).toBe(403);
    expect((await saveCategories("admin", ["Coding", "coding"])).status).toBe(400);
    expect((await saveCategories("admin", ["Unused Category"], "/admin/interviews/daybreak-frontend-ai/categories")).status).toBe(404);
    expect((await saveCategories("admin", ["system design", "Streaming patterns"])).status).toBe(200);
    expect(await categoriesOfPrompt()).toMatchObject({
      category: "System design",
      categories: ["System design", "Streaming patterns"],
    });
    const categoryPool = await (await app.request("/admin/interviews/categories", { headers: { user: "admin" } })).json() as string[];
    expect(categoryPool).toContain("Streaming patterns");
    expect(categoryPool).not.toContain("system design");
    expect(categoryPool).not.toContain("Unused Category");
    expect(categoryPool).not.toContain("Product security");
    expect(categoryPool).not.toContain("Customer delivery");
    expect((await saveCategories("admin", [])).status).toBe(200);
    expect(await categoriesOfPrompt()).toMatchObject({ category: "", categories: [] });
    expect((await saveCategories("admin", ["Frontend", "AI interfaces"])).status).toBe(200);

    expect((await request("options", "")).status).toBe(401);
    const onboarding = await store.options();
    expect(onboarding.identity.map(option => option.id)).not.toContain("security");
    expect(onboarding.identity.map(option => option.id)).not.toContain("fde");
    expect(onboarding.interests.map(option => option.id)).toEqual(expect.arrayContaining(["security", "fde"]));
    expect(await store.readItem("jobs", "clearroute-fde")).toBeNull();
    expect(await store.readItem("jobs", "seam-product-security")).toBeNull();
    expect(await store.readItem("articles", "scope-a-forward-deployed-pilot")).toBeNull();
    expect(await store.readItem("articles", "review-authorization-for-exports")).toBeNull();
    const allPrompts = await (await request("content/interviews?mode=all", "a")).json() as Prompt[];
    expect(allPrompts.map(prompt => prompt.id)).not.toContain("scope-a-customer-pilot");
    expect(allPrompts.map(prompt => prompt.id)).not.toContain("review-workspace-export-access");
    expect(allPrompts.map(prompt => prompt.id)).toContain("repair-sdk-quickstart");
    expect(await store.readItem("jobs", "common-thread-senior-platform-engineer")).toBeTruthy();
    expect((await request("content/jobs", "")).status).toBe(401);
    expect((await request("profile", "a", profile)).status).toBe(200);
    for (const invalid of [{ identity: "unknown" }, { languages: ["react"] }, { frameworks: ["no-framework", "react"] }]) {
      expect((await request("profile", "a", { ...profile, ...invalid })).status).toBe(400);
    }
    expect(await (await request("profile", "a")).json()).toEqual(profile);
    expect(await (await request("profile", "b")).json()).toBeNull();
    const jobs = await (await request("content/jobs?limit=3", "a")).json();
    expect(jobs).toHaveLength(3);
    expect(jobs[0].id).toBe("open-stacks-apprentice");
    expect(jobs.flatMap((job: { reasons: string[] }) => job.reasons)).toContain("interest:security");
    expect((await (await request("jobs/" + jobs[0].id, "a")).json()).company).toBe(jobs[0].company);
    expect((await request("jobs/missing", "a")).status).toBe(404);
    expect((await request("content/jobs?limit=-1", "a")).status).toBe(400);
    expect((await (await request("content/jobs?mode=all", "a")).json()).length).toBeGreaterThan(3);
    const articles = await (await request("content/articles", "a")).json();
    expect(articles.length).toBeGreaterThan(3);
    expect(new Set(articles.map((item: { coverImage: string }) => item.coverImage)).size).toBe(articles.length);
    const article = await (await request("articles/" + articles[0].id, "a")).json();
    expect(article.coverImage).toBe(`/articles/covers/${article.id}.webp`);
    expect((await request("profile", "a", { ...profile, frameworks: [] })).status).toBe(200);
    expect((await store.profile("a"))?.frameworks).toEqual([]);
    for (const kind of ["courses", "interviews", "articles"]) {
      const response = await request(`content/${kind}`, "a");
      expect(response.status).toBe(200);
      const items = await response.json() as { reasons: string[] }[];
      const reasons = items.flatMap(item => item.reasons);
      if (kind !== "interviews") {
        expect(items[0].reasons).toContain("identity");
        expect(reasons).toContain("skill:typescript");
      }
      expect(reasons).not.toContain("skill:react");
      expect(reasons).not.toContain("skill:no-framework");
    }
    const prompts = await (await request("content/interviews", "a")).json();
    await request("profile", "a", { ...profile, identity: "platform", interests: [], goals: [] });
    expect((await (await request("content/interviews", "a")).json())[0].id).not.toBe(prompts[0].id);
    expect((await store.profile("a"))?.interests).toEqual([]);
    await store.createCourse("a", { title: "Private", description: "Notes", categories: ["Coding"], trackIds: ["platform"] });
    const courses = (user: string) => store.discover(user, { kind: "courses", mode: "all" });
    expect((await courses("a")).map(item => item.title)).not.toContain("Private");
    expect((await courses("b")).map(item => item.title)).not.toContain("Private");
    await store.setCoursePublished("private", true);
    expect((await courses("b")).map(item => item.title)).toContain("Private");
    expect(await store.discover("a", { kind: "courses", mode: "recommended" })).toContainEqual(
      expect.objectContaining({ title: "Private", reasons: ["identity"] }),
    );
  } finally {
    await store.close();
  }
});

test("restricts specialist AI to Applied AI and Forward Deployment while retaining interview prep", async () => {
  const store = await openStore(":memory:");
  try {
    const contentIds = async (kind: "articles" | "courses" | "jobs" | "interviews") =>
      (await store.discover("a", { kind, mode: "recommended" })).map(item => item.slug ?? item.id);
    const preferences = { ...profile, identity: "backend", goals: ["ai", "interviews", "craft"] };
    await store.saveProfile("a", { ...preferences, interests: ["ai", "fde"] });
    expect(await contentIds("courses")).toContain("ai-engineer-accelerator");
    expect(await contentIds("articles")).toContain("backend-to-applied-ai");

    await store.saveProfile("a", { ...preferences, interests: ["devrel"] });
    expect(await contentIds("courses")).toContain("ai-enabled-engineering-interviews");
    expect(await contentIds("courses")).not.toContain("ai-engineer-accelerator");
    expect(await contentIds("articles")).toContain("ai-enabled-interview-handbook");
    expect(await contentIds("articles")).toContain("observe-a-quickstart-first-run");
    expect(await contentIds("articles")).not.toContain("backend-to-applied-ai");
    expect(await contentIds("articles")).not.toContain("review-ai-output");
    expect(await contentIds("jobs")).not.toContain("stillwater-applied-ai");
    expect(await contentIds("interviews")).toContain("repair-sdk-quickstart");
    expect(await contentIds("interviews")).not.toContain("verify-an-ai-assisted-fix");
    expect(await contentIds("interviews")).not.toContain("design-streaming-reply-ui");
    expect((await store.discover("a", { kind: "interviews", mode: "all" })).map(item => item.id))
      .toContain("verify-an-ai-assisted-fix");

    await store.saveProfile("a", { ...preferences, interests: ["fde"] });
    expect(await contentIds("courses")).toContain("ai-engineer-accelerator");
    expect(await contentIds("articles")).toContain("review-ai-output");
    expect(await contentIds("interviews")).toContain("verify-an-ai-assisted-fix");
    expect(await contentIds("jobs")).not.toContain("stillwater-applied-ai");

    await store.saveProfile("a", { ...preferences, identity: "ai", interests: [] });
    expect(await contentIds("courses")).toContain("ai-engineer-accelerator");
    expect(await contentIds("interviews")).toContain("design-streaming-reply-ui");
    expect(await contentIds("interviews")).toContain("verify-an-ai-assisted-fix");
    expect(await contentIds("jobs")).toContain("stillwater-applied-ai");
  } finally {
    await store.close();
  }
});

test("admins can edit prompt categories and recommendation audiences independently", async () => {
  const store = await openStore(":memory:");
  try {
    const app = createApp(store, async request => request.headers.get("user"), async user => user === "admin");
    const slug = "design-a-rate-limiter";
    const options = "/admin/interviews/options";
    const save = (audience: { everyone: boolean; trackIds: string[] }, user = "admin") =>
      app.request(`/admin/interviews/${slug}/placement`, {
        method: "PUT", headers: { user, "content-type": "application/json" },
        body: JSON.stringify({ categories: ["System design"], audience }),
      });
    const rateLimiter = async (user: string, mode: "recommended" | "all" = "recommended") =>
      (await store.discover(user, { kind: "interviews", mode })).find(prompt => prompt.id === slug);
    await store.saveProfile("devrel", { ...profile, identity: "fullstack", interests: ["devrel"] });
    await store.saveProfile("backend", { ...profile, identity: "backend", interests: [] });
    expect(await rateLimiter("devrel")).toBeUndefined();
    expect(await rateLimiter("backend")).toMatchObject({ categories: ["System design"], reasons: expect.arrayContaining(["identity"]) });
    expect(await rateLimiter("devrel", "all")).toMatchObject({ categories: ["System design"] });

    expect((await app.request(options, { headers: { user: "devrel" } })).status).toBe(403);
    const admin = await (await app.request(options, { headers: { user: "admin" } })).json();
    expect(admin.audiences[slug]).toMatchObject({ everyone: false, trackIds: ["backend", "platform"] });
    expect((await save({ everyone: true, trackIds: [] }, "devrel")).status).toBe(403);
    expect((await save({ everyone: false, trackIds: ["unknown-track"] })).status).toBe(400);
    expect(await rateLimiter("devrel")).toBeUndefined();
    expect((await save({ everyone: false, trackIds: ["devrel"] })).status).toBe(200);
    expect(await rateLimiter("devrel")).toMatchObject({ categories: ["System design"], reasons: expect.arrayContaining(["interest:devrel"]) });
    expect(await rateLimiter("backend")).toBeUndefined();
    expect((await save({ everyone: true, trackIds: [] })).status).toBe(200);
    expect(await rateLimiter("devrel")).toMatchObject({ categories: ["System design"] });
    expect(await rateLimiter("backend")).toMatchObject({ categories: ["System design"] });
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
    await store.saveProfile("devrel", { ...profile, identity: "fullstack", interests: ["devrel"] });
    await store.close();
    const db = await connect(file);
    try {
      await db.exec(`PRAGMA foreign_keys=ON;
        DELETE FROM migrations WHERE version='006_remove_security_and_fde_content';
        INSERT INTO categories (id, enabled) VALUES ('Product security', 0);
        INSERT INTO content (kind, slug, published) VALUES ('jobs', 'seam-product-security', 0);
        INSERT INTO job_postings (content_id, data)
          SELECT id, '{"title":"Security role"}' FROM content WHERE kind='jobs' AND slug='seam-product-security';
        INSERT INTO content_categories (content_id, category_id)
          SELECT id, 'Product security' FROM content WHERE kind='jobs' AND slug IN ('seam-product-security', 'common-thread-senior-platform-engineer');
        DELETE FROM content_tracks WHERE track_id='fullstack'
          AND content_id = (SELECT id FROM content WHERE slug='fieldwork-labs-backend-engineer');
        DELETE FROM tracks WHERE id='backend';
        UPDATE courses SET title='Edited demo' WHERE slug='ignite-2-0';
        DELETE FROM migrations WHERE version='003_article_covers';
        DELETE FROM migrations WHERE version='008_ai_content_tracks';
        DELETE FROM migrations WHERE version='010_ai_patch_interview_tracks';
        DELETE FROM migrations WHERE version='011_rate_limiter_tracks';
        INSERT INTO content_tracks (content_id, track_id)
          SELECT id, 'fullstack' FROM content WHERE kind='interviews' AND slug='design-a-rate-limiter';
        UPDATE content SET general = 1 WHERE kind='interviews' AND slug='verify-an-ai-assisted-fix';
        DELETE FROM content_tracks WHERE track_id='fde'
          AND content_id = (SELECT id FROM content WHERE kind='interviews' AND slug='verify-an-ai-assisted-fix');
        INSERT INTO content_tracks (content_id, track_id)
          SELECT id, 'fullstack' FROM content WHERE kind='interviews' AND slug='verify-an-ai-assisted-fix';
        UPDATE content SET general = 1 WHERE slug = 'review-ai-output';
        INSERT INTO content_tracks (content_id, track_id)
          SELECT id, 'frontend' FROM content WHERE slug = 'ai-engineer-accelerator';
        UPDATE articles SET data = json_set(data, '$.coverImage', '/courses/covers/ignite-2-0.webp', '$.body', 'Edited article')
          WHERE content_id = (SELECT id FROM content WHERE kind='articles' AND slug='portfolio-project-evidence');
        UPDATE articles SET data = json_set(data, '$.coverImage', '/images/custom.webp')
          WHERE content_id = (SELECT id FROM content WHERE kind='articles' AND slug='practice-an-interview-explanation');`);
    } finally {
      await db.close();
    }
    const reopened = await openStore(file);
    try {
      expect((await reopened.readCourse("ignite-2-0"))?.title).toBe("Edited demo");
      expect((await reopened.profile("a"))?.identity).toBe("");
      expect((await reopened.options()).identity.map(item => item.id)).not.toContain("backend");
      expect(await reopened.readItem("jobs", "fieldwork-labs-backend-engineer")).toBeNull();
      expect(await reopened.readItem("jobs", "common-thread-senior-platform-engineer")).toBeTruthy();
      expect(await reopened.readItem("jobs", "studio-north-junior-engineer")).toBeTruthy();
      expect(await reopened.readItem("articles", "portfolio-project-evidence")).toMatchObject({
        body: "Edited article", coverImage: "/articles/covers/portfolio-project-evidence.webp",
      });
      expect(await reopened.readItem("articles", "practice-an-interview-explanation")).toMatchObject({
        coverImage: "/images/custom.webp",
      });
      expect(await reopened.readCourse("ai-engineer-accelerator")).toMatchObject({
        published: true, trackIds: ["ai", "fde"],
      });
      expect((await reopened.discover("a", { kind: "articles", mode: "recommended" })).map(item => item.id))
        .not.toContain("review-ai-output");
      const prompts = async (mode: "all" | "recommended") =>
        (await reopened.discover("devrel", { kind: "interviews", mode })).map(item => item.id);
      expect(await prompts("recommended")).not.toContain("verify-an-ai-assisted-fix");
      expect(await prompts("recommended")).not.toContain("design-a-rate-limiter");
      expect(await prompts("all")).toContain("design-a-rate-limiter");
      expect(await prompts("all")).toContain("verify-an-ai-assisted-fix");
      await reopened.saveProfile("devrel", { ...profile, identity: "fullstack", interests: ["fde"] });
      expect(await prompts("recommended")).toContain("verify-an-ai-assisted-fix");
    } finally {
      await reopened.close();
    }
    const updated = await connect(file);
    try {
      expect(await updated.get("SELECT slug FROM content WHERE slug = 'seam-product-security'")).toBeUndefined();
      expect(await updated.get("SELECT content_id FROM job_postings WHERE json_extract(data, '$.title') = 'Security role'")).toBeUndefined();
      expect(await updated.get("SELECT id FROM categories WHERE id = 'Product security'")).toBeUndefined();
      expect(await updated.get("SELECT slug FROM content WHERE slug = 'common-thread-senior-platform-engineer'")).toBeTruthy();
    } finally {
      await updated.close();
    }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
