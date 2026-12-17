import type { Course, CourseModule, CourseOptions, CourseProgress, CourseSummary, CourseTaxonomy, LearningDetails, NewCourse, NewCourseModule, VideoSource } from "@repo/shared/learn";
import type { connect } from "@tursodatabase/database";

import { sampleCourses } from "./learn-samples";

type Database = Awaited<ReturnType<typeof connect>>;

const schema = `
  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY,
    owner_id TEXT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    cover_image TEXT
  );
  CREATE INDEX IF NOT EXISTS courses_owner ON courses (owner_id);

  CREATE TABLE IF NOT EXISTS course_modules (
    course_id INTEGER NOT NULL REFERENCES courses (id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    body TEXT NOT NULL,
    duration_minutes INTEGER,
    video_type TEXT NOT NULL CHECK (video_type IN ('asset', 'vimeo', 'youtube')),
    video_url TEXT NOT NULL,
    position INTEGER NOT NULL,
    PRIMARY KEY (course_id, slug),
    UNIQUE (course_id, position)
  );

  CREATE TABLE IF NOT EXISTS course_module_progress (
    user_id TEXT NOT NULL,
    course_id INTEGER NOT NULL,
    module_slug TEXT NOT NULL,
    completed INTEGER NOT NULL CHECK (completed IN (0, 1)),
    activity_order INTEGER NOT NULL,
    PRIMARY KEY (user_id, course_id, module_slug),
    FOREIGN KEY (course_id, module_slug) REFERENCES course_modules (course_id, slug) ON DELETE CASCADE
  );
  CREATE INDEX IF NOT EXISTS course_progress_activity ON course_module_progress (user_id, activity_order);
`;

// Run within the store's startup transaction so lessons and their course seed together.
export async function initializeLearning(db: Database) {
  await db.exec(schema);
  const columns = await (await db.prepare("PRAGMA table_info(courses)")).all() as { name: string }[];
  if (!columns.some(({ name }) => name === "cover_image")) {
    await db.exec("ALTER TABLE courses ADD COLUMN cover_image TEXT");
  }
  await db.exec(`DELETE FROM courses
    WHERE owner_id IS NULL AND slug IN ('frontend-foundations', 'system-design-in-practice', 'interview-playbook')`);

  const insertCourse = await db.prepare(`INSERT INTO courses (slug, title, description, category, cover_image)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT (slug) DO UPDATE SET
      title = excluded.title, description = excluded.description, category = excluded.category,
      cover_image = excluded.cover_image
    WHERE courses.owner_id IS NULL`);
  const insertModule = await db.prepare(`INSERT INTO course_modules
    (course_id, slug, title, description, body, duration_minutes, video_type, video_url, position)
    SELECT id, ?, ?, ?, ?, ?, ?, ?, ? FROM courses WHERE slug = ? AND owner_id IS NULL
    ON CONFLICT (course_id, slug) DO UPDATE SET
      title = excluded.title, description = excluded.description, body = excluded.body,
      duration_minutes = excluded.duration_minutes, video_type = excluded.video_type, video_url = excluded.video_url`);

  for (const course of sampleCourses) {
    await insertCourse.run(course.slug, course.title, course.description, course.category, course.coverImage);
    for (const [position, module] of course.modules.entries()) {
      await insertModule.run(
        module.slug, module.title, module.description, module.body, module.durationMinutes,
        module.video.type, module.video.url, position, course.slug,
      );
    }
  }
}

export async function migrateCourseDrafts(db: Database) {
  await db.exec(`
    INSERT INTO content (kind, slug, published, general, course_slug)
    SELECT 'courses', slug, 0, 1, slug FROM courses
    WHERE owner_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM content WHERE course_slug = courses.slug);
    INSERT OR IGNORE INTO content_categories (content_id, category_id)
    SELECT content.id, categories.id FROM content JOIN courses ON courses.slug = content.course_slug
    JOIN categories ON categories.id = courses.category COLLATE NOCASE AND categories.enabled = 1
    WHERE courses.owner_id IS NOT NULL;
  `);
}

export async function migrateLessonPlayback(db: Database) {
  await db.exec("ALTER TABLE course_module_progress ADD COLUMN started INTEGER NOT NULL DEFAULT 0 CHECK (started IN (0, 1))");
}

const editorialJoin = "LEFT JOIN content AS editorial ON editorial.course_slug = courses.slug";
const summary = `courses.slug, courses.title, courses.description, courses.category,
  courses.cover_image AS coverImage, COALESCE(editorial.published, 0) AS published,
  (SELECT json_group_array(category_id) FROM (
    SELECT category_id FROM content_categories JOIN categories ON categories.id = category_id
    WHERE content_id = editorial.id AND categories.enabled = 1
    ORDER BY category_id <> courses.category, category_id COLLATE NOCASE
  )) AS categories,
  (SELECT json_group_array(track_id) FROM content_tracks WHERE content_id = editorial.id) AS trackIds,
  (SELECT COUNT(*) FROM course_modules WHERE course_id = courses.id) AS moduleCount`;
type CourseRow = Omit<CourseSummary, "canEdit" | "published" | "categories" | "trackIds"> & {
  published: number;
  categories: string;
  trackIds: string;
};
type CourseProgressRow = CourseRow & Pick<CourseProgress, "completedModules" | "resumeModuleSlug">;
type ModuleRow = Omit<CourseModule, "video"> & { videoType: VideoSource["type"]; videoUrl: string };
type ModuleProgressRow = { completed: number };

const visibleModule = `FROM courses JOIN course_modules ON course_modules.course_id = courses.id
  ${editorialJoin} WHERE courses.slug = ? AND course_modules.slug = ? AND editorial.published = 1`;

function toSummary({ published, categories, trackIds, ...course }: CourseRow, canEdit = false): CourseSummary {
  return { ...course, categories: JSON.parse(categories), trackIds: JSON.parse(trackIds), published: published === 1, canEdit };
}

function slugFor(title: string, fallback: string) {
  const slug = title.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70).replace(/-$/, "");
  return slug && slug !== "new" ? slug : fallback;
}

type Created = { status: "created"; slug: string } | { status: "conflict" };

async function insertWithSlug(
  title: string,
  preferred: string | undefined,
  fallback: string,
  insert: (slug: string) => Promise<{ slug: string } | undefined>,
): Promise<Created> {
  const slug = preferred ?? slugFor(title, fallback);
  const created = await insert(slug);
  if (created) return { status: "created", slug: created.slug };
  if (preferred) return { status: "conflict" };

  const generated = await insert(`${slug}-${crypto.randomUUID().slice(0, 8)}`);
  return generated ? { status: "created", slug: generated.slug } : { status: "conflict" };
}

export function createLearningStore(db: Database) {
  type Transaction = Parameters<Parameters<Database["transactionAsync"]>[0]>[0];
  async function validTaxonomy(txn: Transaction, taxonomy: CourseTaxonomy) {
    const categories = await txn.all("SELECT id FROM categories WHERE enabled = 1 AND id IN (SELECT value FROM json_each(?))", [JSON.stringify(taxonomy.categories)]);
    const tracks = await txn.all("SELECT id FROM tracks WHERE (identity_label IS NOT NULL OR interest_label IS NOT NULL) AND id IN (SELECT value FROM json_each(?))", [JSON.stringify(taxonomy.trackIds)]);
    return categories.length === taxonomy.categories.length && tracks.length === taxonomy.trackIds.length;
  }

  async function assignTaxonomy(txn: Transaction, id: number, { categories, trackIds }: CourseTaxonomy) {
    await txn.run("DELETE FROM content_categories WHERE content_id = ?", [id]);
    await txn.run("INSERT INTO content_categories (content_id, category_id) SELECT ?, value FROM json_each(?)", [id, JSON.stringify(categories)]);
    // Insert before deleting old tracks so a still-targeted published course never becomes an orphan.
    await txn.run("UPDATE content SET general = ? WHERE id = ?", [Number(trackIds.length === 0), id]);
    await txn.run("INSERT OR IGNORE INTO content_tracks (content_id, track_id) SELECT ?, value FROM json_each(?)", [id, JSON.stringify(trackIds)]);
    await txn.run("DELETE FROM content_tracks WHERE content_id = ? AND track_id NOT IN (SELECT value FROM json_each(?))", [id, JSON.stringify(trackIds)]);
    await txn.run("UPDATE courses SET category = ? WHERE slug = (SELECT course_slug FROM content WHERE id = ?)", [categories[0] ?? "General", id]);
  }

  return {
    async listCourses(admin = false): Promise<CourseSummary[]> {
      const rows = await db.all(`SELECT ${summary} FROM courses ${editorialJoin}
        ${admin ? "" : "WHERE editorial.published = 1"} ORDER BY courses.id`) as CourseRow[];
      return rows.map(row => toSummary(row, admin));
    },

    async courseOptions(): Promise<CourseOptions> {
      const categories = await db.all("SELECT id FROM categories WHERE enabled = 1 ORDER BY id COLLATE NOCASE") as { id: string }[];
      const tracks = await db.all(`SELECT id, COALESCE(identity_label, interest_label) AS label FROM tracks
        WHERE identity_label IS NOT NULL OR interest_label IS NOT NULL ORDER BY label COLLATE NOCASE`) as CourseOptions["tracks"];
      return { categories: categories.map(({ id }) => id), tracks };
    },

    async listCourseProgress(userId: string): Promise<CourseProgress[]> {
      const rows = await (await db.prepare(`WITH progress AS (
        SELECT course_id, SUM(completed) AS completedModules, MAX(activity_order) AS lastActivity
        FROM course_module_progress WHERE user_id = ?1 AND (started = 1 OR completed = 1) GROUP BY course_id
      ), incomplete AS (
        SELECT lesson.course_id, lesson.slug, lesson.position FROM course_modules AS lesson
        JOIN progress ON progress.course_id = lesson.course_id
        LEFT JOIN course_module_progress AS tracked
          ON tracked.course_id = lesson.course_id AND tracked.module_slug = lesson.slug AND tracked.user_id = ?1
        WHERE COALESCE(tracked.completed, 0) = 0
      ), resume AS (
        SELECT progress.course_id, progress.completedModules, progress.lastActivity, recent.module_slug AS recentSlug,
          COALESCE(MIN(CASE WHEN incomplete.position >= recentLesson.position THEN incomplete.position END),
            MIN(incomplete.position)) AS nextPosition
        FROM progress
        JOIN course_module_progress AS recent
          ON recent.course_id = progress.course_id AND recent.activity_order = progress.lastActivity AND recent.user_id = ?1
        JOIN course_modules AS recentLesson ON recentLesson.course_id = progress.course_id AND recentLesson.slug = recent.module_slug
        LEFT JOIN incomplete ON incomplete.course_id = progress.course_id
        GROUP BY progress.course_id, progress.completedModules, progress.lastActivity, recent.module_slug
      )
      SELECT ${summary}, resume.completedModules, COALESCE(nextLesson.slug, resume.recentSlug) AS resumeModuleSlug
      FROM courses JOIN resume ON resume.course_id = courses.id ${editorialJoin}
      LEFT JOIN course_modules AS nextLesson ON nextLesson.course_id = courses.id AND nextLesson.position = resume.nextPosition
      WHERE editorial.published = 1
      ORDER BY resume.lastActivity DESC`)).all(userId) as CourseProgressRow[];
      return rows.map(({ completedModules, resumeModuleSlug, ...course }) => ({
        ...toSummary(course), completedModules, resumeModuleSlug,
      }));
    },

    async getModuleProgress(userId: string, courseSlug: string, moduleSlug: string): Promise<{ completed: boolean } | null> {
      const row = await db.get(`SELECT COALESCE((
        SELECT completed FROM course_module_progress WHERE user_id = ?
          AND course_id = courses.id AND module_slug = course_modules.slug
      ), 0) AS completed ${visibleModule}`, [userId, courseSlug, moduleSlug]) as ModuleProgressRow | undefined;
      return row ? { completed: row.completed === 1 } : null;
    },

    async updateModuleProgress(userId: string, courseSlug: string, moduleSlug: string, completed: boolean): Promise<{ completed: boolean } | null> {
      const row = await (await db.prepare(`INSERT INTO course_module_progress
        (user_id, course_id, module_slug, completed, started, activity_order)
        SELECT ?, courses.id, course_modules.slug, ?, 1,
          (SELECT COALESCE(MAX(activity_order), 0) + 1 FROM course_module_progress WHERE user_id = ?)
        ${visibleModule}
        ON CONFLICT (user_id, course_id, module_slug) DO UPDATE SET
          completed = MAX(course_module_progress.completed, excluded.completed),
          started = 1,
          activity_order = excluded.activity_order
        RETURNING completed`)).get(userId, Number(completed), userId, courseSlug, moduleSlug) as ModuleProgressRow | undefined;
      return row ? { completed: row.completed === 1 } : null;
    },

    async readCourse(slug: string, admin = false): Promise<Course | null> {
      const row = await db.get(`SELECT courses.id, ${summary} FROM courses ${editorialJoin}
        WHERE courses.slug = ? ${admin ? "" : "AND editorial.published = 1"}`, [slug]) as (CourseRow & { id: number }) | undefined;
      if (!row) return null;

      const { id, ...course } = row;
      const modules = await (await db.prepare(`SELECT slug, title, description, body, duration_minutes AS durationMinutes,
        video_type AS videoType, video_url AS videoUrl FROM course_modules
        WHERE course_id = ? ORDER BY position`)).all(id) as ModuleRow[];
      return {
        ...toSummary(course, admin),
        modules: modules.map(({ videoType, videoUrl, ...module }) => ({ ...module, video: { type: videoType, url: videoUrl } })),
      };
    },

    createCourse: db.transactionAsync(async (txn, userId: string, course: NewCourse): Promise<Created | { status: "invalid-taxonomy" }> => {
      if (!(await validTaxonomy(txn, course))) return { status: "invalid-taxonomy" };
      const created = await insertWithSlug(course.title, course.slug, "course", async (slug) =>
        await txn.get(`INSERT INTO courses (owner_id, slug, title, description, category)
          VALUES (?, ?, ?, ?, ?) ON CONFLICT (slug) DO NOTHING RETURNING slug`,
        [userId, slug, course.title, course.description, course.categories[0] ?? "General"]) as { slug: string } | undefined,
      );
      if (created.status === "created") {
        const { id } = await txn.get(`INSERT INTO content (kind, slug, published, general, course_slug)
          VALUES ('courses', ?, 0, 1, ?) RETURNING id`, [created.slug, created.slug]) as { id: number };
        await assignTaxonomy(txn, id, course);
      }
      return created;
    }).immediate,

    updateCourseTaxonomy: db.transactionAsync(async (txn, slug: string, taxonomy: CourseTaxonomy) => {
      const content = await txn.get("SELECT id FROM content WHERE course_slug = ?", [slug]) as { id: number } | undefined;
      if (!content) return "not-found";
      if (!(await validTaxonomy(txn, taxonomy))) return "invalid-taxonomy";
      await assignTaxonomy(txn, content.id, taxonomy);
      return "saved";
    }).immediate,

    async setCoursePublished(slug: string, published: boolean) {
      return Boolean(await db.get("UPDATE content SET published = ? WHERE course_slug = ? RETURNING id", [Number(published), slug]));
    },

    async updateCourseDetails(slug: string, { title, description }: LearningDetails) {
      return Boolean(await db.get("UPDATE courses SET title = ?, description = ? WHERE slug = ? RETURNING id",
        [title, description, slug]));
    },

    async updateModuleDetails(courseSlug: string, moduleSlug: string, { title, description }: LearningDetails) {
      return Boolean(await db.get(`UPDATE course_modules SET title = ?, description = ?
        WHERE course_id = (SELECT id FROM courses WHERE slug = ?) AND slug = ? RETURNING slug`,
        [title, description, courseSlug, moduleSlug]));
    },

    async createCourseModule(courseSlug: string, module: NewCourseModule): Promise<Created | { status: "not-found" }> {
      const course = await db.get("SELECT id FROM courses WHERE slug = ?", [courseSlug]) as { id: number } | undefined;
      if (!course) return { status: "not-found" };

      const statement = await db.prepare(`INSERT INTO course_modules
        (course_id, slug, title, description, body, duration_minutes, video_type, video_url, position)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?,
          (SELECT COALESCE(MAX(position) + 1, 0) FROM course_modules WHERE course_id = ?))
        ON CONFLICT (course_id, slug) DO NOTHING RETURNING slug`);
      return insertWithSlug(module.title, module.slug, "module", async (slug) =>
        await statement.get(
          course.id, slug, module.title, module.description, module.body, module.durationMinutes,
          module.video.type, module.video.url, course.id,
        ) as { slug: string } | undefined,
      );
    },

    async updateModuleNotes(courseSlug: string, moduleSlug: string, body: string): Promise<boolean> {
      const updated = await (await db.prepare(`UPDATE course_modules SET body = ?
        WHERE slug = ? AND course_id = (SELECT id FROM courses WHERE slug = ?)
        RETURNING slug`)).get(body, moduleSlug, courseSlug);
      return Boolean(updated);
    },
  };
}
