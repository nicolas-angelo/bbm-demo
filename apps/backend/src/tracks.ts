import { categoryKey, type Article, type InterviewAudience, type InterviewPlacementOptions, type Job, type Prompt } from "@repo/shared/tracks";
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
  | { kind: "interviews"; item: Omit<Prompt, "categories"> }
  | { kind: "articles"; item: Article }
  | { kind: "courses"; item: { id: string } }
);

export const tables = {
  jobs: "job_postings", interviews: "interview_prompts", articles: "articles",
};

export function createInterviewCategories(db: Database) {
  const recommendableTrack = "identity_label IS NOT NULL OR interest_label IS NOT NULL";

  async function listInterviewCategories() {
    const rows = await db.all("SELECT id FROM categories WHERE enabled = 1 ORDER BY id COLLATE NOCASE, id") as { id: string }[];
    return rows.map(row => row.id);
  }

  async function interviewPlacementOptions(): Promise<InterviewPlacementOptions> {
    const categories = await listInterviewCategories();
    const tracks = await db.all(`SELECT id, COALESCE(identity_label, interest_label) AS label FROM tracks
      WHERE ${recommendableTrack} ORDER BY label COLLATE NOCASE`) as InterviewPlacementOptions["tracks"];
    const rows = await db.all(`SELECT slug, general, (SELECT json_group_array(track_id) FROM content_tracks
      WHERE content_id = content.id) AS trackIds FROM content WHERE kind = 'interviews'`) as
      { slug: string; general: number; trackIds: string }[];
    return {
      categories, tracks,
      audiences: Object.fromEntries(rows.map(({ slug, general, trackIds }) =>
        [slug, { everyone: general === 1, trackIds: JSON.parse(trackIds) }])),
    };
  }

  const replaceInterviewCategories = db.transactionAsync(async (txn, slug: string, names: string[], audience?: InterviewAudience) => {
    const prompt = await txn.get(`SELECT content.id FROM content JOIN interview_prompts ON content_id = content.id
      WHERE content.kind = 'interviews' AND content.slug = ?`, [slug]) as { id: number } | undefined;
    if (!prompt) return "not-found";

    const categories = await txn.all("SELECT id, enabled FROM categories ORDER BY id") as { id: string; enabled: number }[];
    const existing = new Map(categories.map(row => [categoryKey(row.id), row]));
    if (names.some(name => existing.get(categoryKey(name))?.enabled === 0)) return "disabled-category";
    if (audience) {
      const trackIds = JSON.stringify(audience.trackIds);
      const choices = await txn.all(`SELECT id FROM tracks WHERE (${recommendableTrack})
        AND id IN (SELECT value FROM json_each(?))`, [trackIds]);
      if (choices.length !== audience.trackIds.length) return "invalid-tracks";
      await txn.run("UPDATE content SET general = ? WHERE id = ?", [Number(audience.everyone), prompt.id]);
      // Insert the new audience before removing old links so the orphan trigger cannot unpublish the prompt.
      await txn.run("INSERT OR IGNORE INTO content_tracks (content_id, track_id) SELECT ?, value FROM json_each(?)", [prompt.id, trackIds]);
      await txn.run("DELETE FROM content_tracks WHERE content_id = ? AND track_id NOT IN (SELECT value FROM json_each(?))", [prompt.id, trackIds]);
    }
    const selected = names.map(name => existing.get(categoryKey(name))?.id ?? name);
    const json = JSON.stringify(selected);
    await txn.run("INSERT OR IGNORE INTO categories (id) SELECT value FROM json_each(?)", [json]);
    await txn.run("DELETE FROM content_categories WHERE content_id = ?", [prompt.id]);
    await txn.run("INSERT INTO content_categories (content_id, category_id) SELECT ?, value FROM json_each(?)", [prompt.id, json]);
    // Keep the original single-category field available to existing consumers.
    await txn.run("UPDATE interview_prompts SET data = json_set(data, '$.category', ?) WHERE content_id = ?", [selected[0] ?? "", prompt.id]);
    return "saved";
  }).immediate;

  return { listInterviewCategories, interviewPlacementOptions, replaceInterviewCategories };
}

export async function migrateRateLimiterTracks(db: Database) {
  await db.exec(`DELETE FROM content_tracks WHERE track_id = 'fullstack' AND content_id IN (
    SELECT id FROM content WHERE kind = 'interviews' AND slug = 'design-a-rate-limiter'
  )`);
}

export async function retireSecurityAndFde(db: Database) {
  await db.exec(`
    UPDATE tracks SET identity_label = NULL WHERE id IN ('security', 'fde');

    ALTER TABLE categories ADD COLUMN enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0, 1));
    UPDATE categories SET enabled = 0
    WHERE id COLLATE NOCASE IN (
      'Security', 'Security Engineer', 'Product security', 'Cybersecurity',
      'FDE', 'Forward Deployed Engineer', 'Forward Deployment', 'Customer delivery'
    );
    INSERT OR IGNORE INTO categories (id, enabled)
    SELECT name, 0 FROM (
      SELECT 'Security Engineer' AS name UNION ALL SELECT 'Cybersecurity'
      UNION ALL SELECT 'FDE' UNION ALL SELECT 'Forward Deployed Engineer' UNION ALL SELECT 'Forward Deployment'
    ) AS retired
    WHERE NOT EXISTS (SELECT 1 FROM categories WHERE id = retired.name COLLATE NOCASE);

    UPDATE content SET published = 0
    WHERE (kind = 'jobs' AND slug IN ('clearroute-fde', 'seam-product-security'))
      OR (kind = 'interviews' AND slug IN ('scope-a-customer-pilot', 'review-workspace-export-access'))
      OR (kind = 'articles' AND slug IN ('scope-a-forward-deployed-pilot', 'review-authorization-for-exports'))
      OR (
        EXISTS (SELECT 1 FROM content_categories WHERE content_id = content.id)
        AND NOT EXISTS (
          SELECT 1 FROM content_categories JOIN categories ON categories.id = category_id
          WHERE content_id = content.id AND categories.enabled = 1
        )
      );
  `);
}

export async function removeSecurityAndFdeContent(db: Database) {
  await db.exec(`
    CREATE TEMP TABLE removed_role_categories AS
    SELECT id FROM categories
    WHERE enabled = 0 AND id COLLATE NOCASE IN (
      'Security', 'Security Engineer', 'Product security', 'Cybersecurity',
      'FDE', 'Forward Deployed Engineer', 'Forward Deployment', 'Customer delivery'
    );

    DELETE FROM content
    WHERE (kind = 'jobs' AND slug IN ('clearroute-fde', 'seam-product-security'))
      OR (kind = 'interviews' AND slug IN ('scope-a-customer-pilot', 'review-workspace-export-access'))
      OR (kind = 'articles' AND slug IN ('scope-a-forward-deployed-pilot', 'review-authorization-for-exports'))
      OR (kind <> 'courses' AND published = 0
        AND EXISTS (
          SELECT 1 FROM content_categories WHERE content_id = content.id AND category_id IN (SELECT id FROM removed_role_categories)
        )
        AND NOT EXISTS (
          SELECT 1 FROM content_categories WHERE content_id = content.id AND category_id NOT IN (SELECT id FROM removed_role_categories)
        )
      );
  `);

  for (const table of [tables.interviews, tables.articles]) {
    await db.exec(`
      UPDATE ${table}
      SET data = json_set(data, '$.category', COALESCE((
        SELECT category_id FROM content_categories
        WHERE content_id = ${table}.content_id AND category_id NOT IN (SELECT id FROM removed_role_categories)
        ORDER BY category_id COLLATE NOCASE, category_id LIMIT 1
      ), ''))
      WHERE json_extract(data, '$.category') COLLATE NOCASE IN (SELECT id FROM removed_role_categories);
    `);
  }
  await db.exec(`
    DELETE FROM categories WHERE id IN (SELECT id FROM removed_role_categories);
    DROP TABLE removed_role_categories;
  `);
}

export async function migrateArticleCovers(db: Database) {
  const update = await db.prepare(`UPDATE articles SET data = json_set(data, '$.coverImage', ?)
    WHERE content_id = (SELECT id FROM content WHERE kind = 'articles' AND slug = ?)
      AND json_extract(data, '$.coverImage') IN (
        '/courses/covers/ignite-2-0.webp',
        '/courses/covers/ai-enabled-engineering-interviews.webp',
        '/courses/covers/ai-engineer-accelerator.webp'
      )`);
  for (const sample of samples) {
    if (sample.kind === "articles") await update.run(sample.item.coverImage, sample.item.id);
  }
}

export async function migrateAiContentTracks(db: Database) {
  const specialized = new Set([
    "daybreak-frontend-ai", "stillwater-applied-ai", "design-streaming-reply-ui",
    "review-ai-output", "design-streaming-ai-interfaces", "backend-to-applied-ai", "ai-engineer-accelerator",
  ]);
  const update = await db.prepare("UPDATE content SET general = 0 WHERE kind = ? AND slug = ? RETURNING id");
  const add = await db.prepare(`INSERT OR IGNORE INTO content_tracks (content_id, track_id)
    SELECT ?, id FROM tracks WHERE id IN (SELECT value FROM json_each(?))`);
  const remove = await db.prepare(`DELETE FROM content_tracks WHERE content_id = ?
    AND track_id NOT IN (SELECT value FROM json_each(?))`);
  for (const { kind, item, tracks } of samples) {
    if (!specialized.has(item.id)) continue;
    const content = await update.get(kind, item.id) as { id: number } | undefined;
    if (!content) continue;
    const targets = JSON.stringify(tracks);
    // Add the specialized tracks before removing broad assignments so a published item keeps its status.
    await add.run(content.id, targets);
    await remove.run(content.id, targets);
  }
}

export async function migrateAiPatchInterviewTracks(db: Database) {
  const prompt = await db.get(`UPDATE content SET general = 0
    WHERE kind = 'interviews' AND slug = 'verify-an-ai-assisted-fix' RETURNING id`) as { id: number } | undefined;
  if (!prompt) return;

  // Add the new match before removing the old links so the orphan trigger preserves a published prompt.
  await (await db.prepare(`INSERT OR IGNORE INTO content_tracks (content_id, track_id)
    SELECT ?, id FROM tracks WHERE id IN ('ai', 'fde')`)).run(prompt.id);
  await (await db.prepare(`DELETE FROM content_tracks
    WHERE content_id = ? AND track_id NOT IN ('ai', 'fde')`)).run(prompt.id);
}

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
  const tag = await db.prepare("INSERT OR IGNORE INTO tags (id, label, kind) VALUES (?, ?, 'topic')");
  const category = await db.prepare("INSERT OR IGNORE INTO categories (id) VALUES (?)");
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
