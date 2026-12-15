import type { Article, Job, Prompt } from "@repo/shared/tracks";
import type { Database } from "./profiles";
import { samples } from "./track-samples";

export type Sample = {
  tracks: string[];
  goals: string[];
  tags: string[];
  categories: string[];
  experience?: string;
  proficiency?: string;
} & (
  | { kind: "jobs"; item: Job }
  | { kind: "interviews"; item: Prompt }
  | { kind: "articles"; item: Article }
  | { kind: "courses"; item: { id: string } }
);

export const tables = {
  jobs: "job_postings", interviews: "interview_prompts", articles: "articles",
};

export async function initializeContent(db: Database) {
  await db.exec(`
    CREATE TABLE content (
      id INTEGER PRIMARY KEY,
      kind TEXT NOT NULL CHECK(kind IN ('jobs','interviews','articles','courses')),
      slug TEXT NOT NULL,
      published INTEGER NOT NULL DEFAULT 1,
      general INTEGER NOT NULL DEFAULT 0,
      experience TEXT, proficiency TEXT,
      course_slug TEXT REFERENCES courses(slug) ON DELETE CASCADE,
      UNIQUE(kind, slug),
      CHECK ((kind = 'courses' AND course_slug IS NOT NULL AND course_slug = slug)
        OR (kind <> 'courses' AND course_slug IS NULL))
    );
    CREATE TABLE categories (id TEXT PRIMARY KEY);
    CREATE TABLE content_tracks (
      content_id INTEGER REFERENCES content(id) ON DELETE CASCADE,
      track_id TEXT REFERENCES tracks(id) ON DELETE CASCADE, PRIMARY KEY(content_id, track_id)
    );
    CREATE INDEX track_content ON content_tracks(track_id, content_id);
    CREATE TABLE content_goals (
      content_id INTEGER REFERENCES content(id) ON DELETE CASCADE,
      goal_id TEXT REFERENCES goals(id) ON DELETE CASCADE, PRIMARY KEY(content_id, goal_id)
    );
    CREATE TABLE content_tags (
      content_id INTEGER REFERENCES content(id) ON DELETE CASCADE,
      tag_id TEXT REFERENCES tags(id) ON DELETE CASCADE, PRIMARY KEY(content_id, tag_id)
    );
    CREATE TABLE content_categories (
      content_id INTEGER REFERENCES content(id) ON DELETE CASCADE,
      category_id TEXT REFERENCES categories(id) ON DELETE CASCADE, PRIMARY KEY(content_id, category_id)
    );
    CREATE TRIGGER retire_orphan AFTER DELETE ON content_tracks
      WHEN NOT EXISTS (SELECT 1 FROM content_tracks WHERE content_id = OLD.content_id)
    BEGIN
      UPDATE content SET published = 0 WHERE id = OLD.content_id AND general = 0;
    END;
  `);
  for (const table of Object.values(tables)) {
    await db.exec(`CREATE TABLE ${table} (
      content_id INTEGER PRIMARY KEY REFERENCES content(id) ON DELETE CASCADE,
      data TEXT NOT NULL CHECK(json_valid(data))
    )`);
  }
  const insert = await db.prepare(`INSERT INTO content
    (kind, slug, general, experience, proficiency, course_slug) VALUES (?, ?, ?, ?, ?, ?) RETURNING id`);
  const tag = await db.prepare("INSERT OR IGNORE INTO tags VALUES (?, ?, 'topic')");
  const category = await db.prepare("INSERT OR IGNORE INTO categories VALUES (?)");
  for (const sample of samples) {
    const { kind, item } = sample;
    if (kind === "courses") {
      const demo = await (await db.prepare("SELECT id FROM courses WHERE slug = ? AND owner_id IS NULL")).get(item.id);
      if (!demo) continue;
    }
    const { id } = await insert.get(kind, item.id, Number(!sample.tracks.length),
      sample.experience ?? null, sample.proficiency ?? null, kind === "courses" ? item.id : null) as { id: number };
    if (kind !== "courses") {
      await (await db.prepare(`INSERT INTO ${tables[kind]} VALUES (?, ?)`)).run(id, JSON.stringify(item));
    }
    for (const name of sample.tags) await tag.run(name, name);
    for (const name of sample.categories) await category.run(name);
    for (const group of ["tracks", "tags", "goals", "categories"] as const) {
      const link = await db.prepare(`INSERT INTO content_${group} VALUES (?, ?)`);
      for (const value of sample[group]) await link.run(id, value);
    }
  }
}
