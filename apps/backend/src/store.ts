import { mkdir } from "node:fs/promises";
import { dirname } from "node:path";

import type { Application, ApplicationFields, ApplicationSummary, Interview, InterviewFields, NewApplication, NewInterview } from "@repo/shared";
import { connect } from "@tursodatabase/database";

import { createLearningStore, initializeLearning, migrateCourseDrafts, migrateLessonPlayback } from "./learn-store";
import { createInterviewCategories, initializeContent, migrateAiContentTracks, migrateAiPatchInterviewTracks, migrateArticleCovers, migrateRateLimiterTracks, removeSecurityAndFdeContent, retireSecurityAndFde } from "./tracks";
import { createRecommendations } from "./recommendations";
import { createProfiles, initializeProfiles, migrateManagedOptions } from "./profiles";

const schema = `
  CREATE TABLE IF NOT EXISTS applications (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    posting_id TEXT,
    company TEXT NOT NULL,
    company_website TEXT,
    role TEXT NOT NULL,
    job_url TEXT,
    stage TEXT NOT NULL CHECK (stage IN ('saved','applied','screening','interviewing','offer','accepted','rejected','withdrawn')),
    applied_on TEXT,
    next_action TEXT,
    follow_up_on TEXT,
    recruiter_name TEXT,
    recruiter_email TEXT,
    notes TEXT,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    UNIQUE (user_id, posting_id)
  );
  CREATE INDEX IF NOT EXISTS applications_user_updated ON applications (user_id, updated_at DESC);
  CREATE INDEX IF NOT EXISTS applications_user_follow_up ON applications (user_id, follow_up_on);

  CREATE TABLE IF NOT EXISTS interviews (
    id TEXT PRIMARY KEY NOT NULL,
    application_id TEXT NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    kind TEXT NOT NULL,
    scheduled_on TEXT,
    notes TEXT
  );
  CREATE INDEX IF NOT EXISTS interviews_application ON interviews (application_id, scheduled_on);

  CREATE TABLE IF NOT EXISTS stage_history (
    id INTEGER PRIMARY KEY,
    application_id TEXT NOT NULL REFERENCES applications (id) ON DELETE CASCADE,
    stage TEXT NOT NULL,
    changed_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
  );
  CREATE INDEX IF NOT EXISTS stage_history_application ON stage_history (application_id, id DESC);
  CREATE TRIGGER IF NOT EXISTS application_created AFTER INSERT ON applications
  BEGIN
    INSERT INTO stage_history (application_id, stage) VALUES (NEW.id, NEW.stage);
  END;
  CREATE TRIGGER IF NOT EXISTS application_stage_changed AFTER UPDATE OF stage ON applications
  WHEN NEW.stage <> OLD.stage
  BEGIN
    INSERT INTO stage_history (application_id, stage) VALUES (NEW.id, NEW.stage);
  END;
`;

const summary = `id, posting_id AS postingId, company, company_website AS companyWebsite, role, stage, applied_on AS appliedOn,
  next_action AS nextAction, follow_up_on AS followUpOn, updated_at AS updatedAt`;
const detail = `${summary}, job_url AS jobUrl, recruiter_name AS recruiterName, recruiter_email AS recruiterEmail, notes`;
const interview = `id, name, kind, scheduled_on AS scheduledOn, notes`;

export async function openStore(file: string) {
  if (file !== ":memory:") await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  const db = await connect(file);
  await db.exec("PRAGMA foreign_keys = ON;");
  await db.exec("PRAGMA busy_timeout = 5000;");
  await db.exec(schema);
  await db.exec("BEGIN IMMEDIATE");
  try {
    const columns = await (await db.prepare("PRAGMA table_info(applications)")).all() as { name: string }[];
    if (!columns.some(({ name }) => name === "company_website")) {
      await db.exec("ALTER TABLE applications ADD COLUMN company_website TEXT");
    }
    await db.exec("CREATE TABLE IF NOT EXISTS migrations (version TEXT PRIMARY KEY)");
    async function migrate(version: string, apply: typeof initializeProfiles) {
      const applied = await (await db.prepare("SELECT version FROM migrations WHERE version = ?")).get(version);
      if (applied) return;
      await apply(db);
      await (await db.prepare("INSERT INTO migrations VALUES (?)")).run(version);
    }
    await migrate("000_learning", initializeLearning);
    await migrate("001_profiles", initializeProfiles);
    await migrate("002_content", initializeContent);
    await migrate("003_article_covers", migrateArticleCovers);
    await migrate("004_managed_options", migrateManagedOptions);
    await migrate("005_retire_security_and_fde", retireSecurityAndFde);
    await migrate("006_remove_security_and_fde_content", removeSecurityAndFdeContent);
    await migrate("007_course_drafts", migrateCourseDrafts);
    await migrate("008_ai_content_tracks", migrateAiContentTracks);
    await migrate("009_lesson_playback", migrateLessonPlayback);
    await migrate("010_ai_patch_interview_tracks", migrateAiPatchInterviewTracks);
    await migrate("011_rate_limiter_tracks", migrateRateLimiterTracks);
    await db.exec("COMMIT");
  } catch (error) {
    await db.exec("ROLLBACK");
    throw error;
  }

  const learning = createLearningStore(db);
  const profiles = createProfiles(db);
  return {
    ...learning,
    ...profiles,
    ...createRecommendations(db, profiles, learning),
    ...createInterviewCategories(db),
    async list(userId: string) {
      return await (await db.prepare(`SELECT ${summary} FROM applications WHERE user_id = ? ORDER BY updated_at DESC, id`)).all(userId) as ApplicationSummary[];
    },
    async followUp(userId: string) {
      const row = await (await db.prepare(`SELECT ${summary} FROM applications
        WHERE user_id = ? AND follow_up_on IS NOT NULL AND stage NOT IN ('accepted', 'rejected', 'withdrawn')
        ORDER BY follow_up_on, updated_at DESC, id LIMIT 1`)).get(userId);
      return (row as ApplicationSummary | undefined) ?? null;
    },
    async read(userId: string, id: string): Promise<Application | null> {
      const app = await (await db.prepare(`SELECT ${detail} FROM applications WHERE id = ? AND user_id = ?`)).get(id, userId);
      if (!app) return null;
      const interviews = await (await db.prepare(`SELECT ${interview} FROM interviews
        WHERE application_id IN (SELECT id FROM applications WHERE id = ? AND user_id = ?)
        ORDER BY scheduled_on IS NULL, scheduled_on, rowid`)).all(id, userId) as Interview[];
      const history = await (await db.prepare(`SELECT stage, changed_at AS changedAt FROM stage_history
        WHERE application_id IN (SELECT id FROM applications WHERE id = ? AND user_id = ?)
        ORDER BY id DESC`)).all(id, userId) as Application["history"];
      return { ...(app as Omit<Application, "interviews" | "history">), interviews, history };
    },
    async create(userId: string, app: NewApplication) {
      const created = await (await db.prepare(`INSERT INTO applications (id, user_id, posting_id, company, company_website, role, job_url, stage,
        applied_on, next_action, follow_up_on, recruiter_name, recruiter_email, notes)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT DO NOTHING RETURNING id`)).get(app.id, userId, app.postingId, app.company, app.companyWebsite ?? null, app.role, app.jobUrl,
          app.stage, app.appliedOn, app.nextAction, app.followUpOn, app.recruiterName, app.recruiterEmail, app.notes) as { id: string } | undefined;
      if (created) return created.id;
      const existing = await (await db.prepare(`SELECT id FROM applications WHERE user_id = ? AND (id = ? OR posting_id = ?)`))
        .get(userId, app.id, app.postingId) as { id: string } | undefined;
      return existing?.id ?? null;
    },
    async update(userId: string, id: string, app: ApplicationFields) {
      const result = await (await db.prepare(`UPDATE applications SET company = ?, role = ?, job_url = ?, stage = ?, applied_on = ?,
        next_action = ?, follow_up_on = ?, recruiter_name = ?, recruiter_email = ?, notes = ?,
        company_website = CASE WHEN ? THEN ? ELSE company_website END,
        updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now') WHERE id = ? AND user_id = ? RETURNING id`))
        .get(app.company, app.role, app.jobUrl, app.stage, app.appliedOn, app.nextAction, app.followUpOn,
          app.recruiterName, app.recruiterEmail, app.notes, app.companyWebsite !== undefined, app.companyWebsite ?? null, id, userId);
      return Boolean(result);
    },
    async addInterview(userId: string, id: string, round: NewInterview) {
      const inserted = await (await db.prepare(`INSERT INTO interviews (id, application_id, name, kind, scheduled_on, notes)
        SELECT ?, id, ?, ?, ?, ? FROM applications WHERE id = ? AND user_id = ?
        ON CONFLICT (id) DO NOTHING RETURNING id`)).get(round.id, round.name, round.kind, round.scheduledOn, round.notes, id, userId);
      if (inserted) return true;
      return Boolean(await (await db.prepare(`SELECT interviews.id FROM interviews JOIN applications ON applications.id = interviews.application_id
        WHERE interviews.id = ? AND applications.id = ? AND applications.user_id = ?`)).get(round.id, id, userId));
    },
    async updateInterview(userId: string, id: string, interviewId: string, round: InterviewFields) {
      const updated = await (await db.prepare(`UPDATE interviews SET name = ?, kind = ?, scheduled_on = ?, notes = ?
        WHERE id = ? AND application_id = ? AND EXISTS (SELECT 1 FROM applications WHERE id = ? AND user_id = ?) RETURNING id`))
        .get(round.name, round.kind, round.scheduledOn, round.notes, interviewId, id, id, userId);
      return Boolean(updated);
    },
    close: () => db.close(),
  };
}

export type TrackerStore = Awaited<ReturnType<typeof openStore>>;
