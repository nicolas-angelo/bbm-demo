import type { Course, CourseModule, CourseProgress, CourseSummary, NewCourse, NewCourseModule, VideoSource } from "@repo/shared/learn";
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

const summary = `courses.slug, courses.title, courses.description, courses.category,
  courses.cover_image AS coverImage, courses.owner_id AS ownerId,
  (SELECT COUNT(*) FROM course_modules WHERE course_id = courses.id) AS moduleCount`;
type CourseRow = Omit<CourseSummary, "canEdit"> & { ownerId: string | null };
type CourseProgressRow = CourseRow & Pick<CourseProgress, "completedModules" | "resumeModuleSlug">;
type ModuleRow = Omit<CourseModule, "video"> & { videoType: VideoSource["type"]; videoUrl: string };
type ModuleProgressRow = { completed: number };

const visibleModule = `FROM courses JOIN course_modules ON course_modules.course_id = courses.id
  WHERE courses.slug = ? AND course_modules.slug = ? AND (courses.owner_id IS NULL OR courses.owner_id = ?)`;

function toSummary({ ownerId, ...course }: CourseRow): CourseSummary {
  return { ...course, canEdit: ownerId !== null };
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
  return {
    async listCourses(userId: string): Promise<CourseSummary[]> {
      const rows = await (await db.prepare(`SELECT ${summary} FROM courses
        WHERE owner_id IS NULL OR owner_id = ? ORDER BY owner_id IS NOT NULL, id`)).all(userId) as CourseRow[];
      return rows.map(toSummary);
    },

    async listCourseProgress(userId: string): Promise<CourseProgress[]> {
      const rows = await (await db.prepare(`WITH progress AS (
        SELECT course_id, SUM(completed) AS completedModules, MAX(activity_order) AS lastActivity
        FROM course_module_progress WHERE user_id = ?1 GROUP BY course_id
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
      FROM courses JOIN resume ON resume.course_id = courses.id
      LEFT JOIN course_modules AS nextLesson ON nextLesson.course_id = courses.id AND nextLesson.position = resume.nextPosition
      WHERE courses.owner_id IS NULL OR courses.owner_id = ?1
      ORDER BY resume.lastActivity DESC`)).all(userId) as CourseProgressRow[];
      return rows.map(({ completedModules, resumeModuleSlug, ...course }) => ({
        ...toSummary(course), completedModules, resumeModuleSlug,
      }));
    },

    async updateModuleProgress(userId: string, courseSlug: string, moduleSlug: string, completed: boolean): Promise<{ completed: boolean } | null> {
      const row = await (await db.prepare(`INSERT INTO course_module_progress
        (user_id, course_id, module_slug, completed, activity_order)
        SELECT ?, courses.id, course_modules.slug, ?,
          (SELECT COALESCE(MAX(activity_order), 0) + 1 FROM course_module_progress WHERE user_id = ?)
        ${visibleModule}
        ON CONFLICT (user_id, course_id, module_slug) DO UPDATE SET
          completed = MAX(course_module_progress.completed, excluded.completed),
          activity_order = excluded.activity_order
        RETURNING completed`)).get(userId, Number(completed), userId, courseSlug, moduleSlug, userId) as ModuleProgressRow | undefined;
      return row ? { completed: row.completed === 1 } : null;
    },

    async readCourse(userId: string, slug: string): Promise<Course | null> {
      const row = await (await db.prepare(`SELECT id, ${summary} FROM courses
        WHERE slug = ? AND (owner_id IS NULL OR owner_id = ?)`)).get(slug, userId) as (CourseRow & { id: number }) | undefined;
      if (!row) return null;

      const { id, ...course } = row;
      const modules = await (await db.prepare(`SELECT slug, title, description, body, duration_minutes AS durationMinutes,
        video_type AS videoType, video_url AS videoUrl FROM course_modules
        WHERE course_id = ? ORDER BY position`)).all(id) as ModuleRow[];
      return {
        ...toSummary(course),
        modules: modules.map(({ videoType, videoUrl, ...module }) => ({ ...module, video: { type: videoType, url: videoUrl } })),
      };
    },

    async createCourse(userId: string, course: NewCourse): Promise<Created> {
      const statement = await db.prepare(`INSERT INTO courses (owner_id, slug, title, description, category)
        VALUES (?, ?, ?, ?, ?) ON CONFLICT (slug) DO NOTHING RETURNING slug`);
      return insertWithSlug(course.title, course.slug, "course", async (slug) =>
        await statement.get(userId, slug, course.title, course.description, course.category) as { slug: string } | undefined,
      );
    },

    async createCourseModule(userId: string, courseSlug: string, module: NewCourseModule): Promise<Created | { status: "not-found" }> {
      const course = await (await db.prepare("SELECT id FROM courses WHERE slug = ? AND owner_id = ?"))
        .get(courseSlug, userId) as { id: number } | undefined;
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

    async updateModuleNotes(userId: string, courseSlug: string, moduleSlug: string, body: string): Promise<boolean> {
      const updated = await (await db.prepare(`UPDATE course_modules SET body = ?
        WHERE slug = ? AND course_id = (SELECT id FROM courses WHERE slug = ? AND owner_id = ?)
        RETURNING slug`)).get(body, moduleSlug, courseSlug, userId);
      return Boolean(updated);
    },
  };
}
