import { optionKey, type ManagedOptions, type OptionFields, type OptionGroup, type Options, type Profile } from "@repo/shared/tracks";
import type { connect } from "@tursodatabase/database";

export type Database = Awaited<ReturnType<typeof connect>>;

const tracks = {
  frontend: "Frontend Engineer", backend: "Backend Engineer", fullstack: "Full Stack Engineer",
  platform: "Platform Engineer", product: "Product Engineer", ai: "Applied AI Engineer",
  fde: null, security: null, devrel: "Developer Relations Engineer",
  founding: "Founding Engineer", exploring: "Exploring my options",
};
const interests: Record<string, string> = {
  ai: "Applied AI", fde: "Forward Deployment", devrel: "Developer Relations", security: "Cybersecurity",
};
const goals = {
  job: "Find a job", interviews: "Pass technical interviews", craft: "Sharpen my skills",
  switch: "Switch specialties", ai: "Build with AI",
};
const languages = {
  typescript: "TypeScript", javascript: "JavaScript", python: "Python", go: "Go", rust: "Rust",
  java: "Java", kotlin: "Kotlin", swift: "Swift", ruby: "Ruby", php: "PHP", c: "C", cpp: "C++",
  csharp: "C#", sql: "SQL", scala: "Scala", elixir: "Elixir",
};
const frameworks = {
  react: "React", nextjs: "Next.js", vue: "Vue", angular: "Angular", svelte: "Svelte", hono: "Hono",
  express: "Express", nestjs: "NestJS", django: "Django", fastapi: "FastAPI", flask: "Flask",
  spring: "Spring Boot", dotnet: ".NET", rails: "Ruby on Rails", laravel: "Laravel",
  langchain: "LangChain", "ai-sdk": "AI SDK",
};

const experience = [
  { id: "beginner", label: "Aspiring engineer" }, { id: "junior", label: "Junior" },
  { id: "mid", label: "Mid-level" }, { id: "senior", label: "Senior" }, { id: "staff", label: "Staff or above" },
];
const proficiency = [
  { id: "new", label: "I haven’t tried coding agents yet" },
  { id: "occasional", label: "I use them occasionally for small tasks" },
  { id: "regular", label: "I use them regularly to build and test features" },
  { id: "advanced", label: "I build and orchestrate agents" },
];

// Expand a single profile write into normalized associations inside the same statement.
// Reads use the live associations so a removed option disappears immediately.
const syncSelections = `
  DELETE FROM user_tags WHERE user_id = NEW.id;
  DELETE FROM user_interests WHERE user_id = NEW.id;
  DELETE FROM user_goals WHERE user_id = NEW.id;
  INSERT INTO user_tags SELECT NEW.id, choice.value FROM json_each(NEW.profile, '$.languages') AS choice;
  INSERT INTO user_tags SELECT NEW.id, choice.value FROM json_each(NEW.profile, '$.frameworks') AS choice;
  INSERT INTO user_interests SELECT NEW.id, choice.value FROM json_each(NEW.profile, '$.interests') AS choice;
  INSERT INTO user_goals SELECT NEW.id, choice.value FROM json_each(NEW.profile, '$.goals') AS choice;
`;

export async function initializeProfiles(db: Database) {
  await db.exec(`
    CREATE TABLE tracks (id TEXT PRIMARY KEY, identity_label TEXT, interest_label TEXT);
    CREATE TABLE goals (id TEXT PRIMARY KEY, label TEXT NOT NULL);
    CREATE TABLE tags (id TEXT PRIMARY KEY, label TEXT NOT NULL, kind TEXT NOT NULL);
    CREATE TABLE users (
      id TEXT PRIMARY KEY, identity TEXT REFERENCES tracks(id) ON DELETE SET NULL,
      profile TEXT NOT NULL, onboarded_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE user_tags (
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      tag_id TEXT REFERENCES tags(id) ON DELETE CASCADE, PRIMARY KEY(user_id, tag_id)
    );
    CREATE TABLE user_interests (
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      track_id TEXT REFERENCES tracks(id) ON DELETE CASCADE, PRIMARY KEY(user_id, track_id)
    );
    CREATE TABLE user_goals (
      user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
      goal_id TEXT REFERENCES goals(id) ON DELETE CASCADE, PRIMARY KEY(user_id, goal_id)
    );
    CREATE TRIGGER profile_created AFTER INSERT ON users BEGIN ${syncSelections} END;
    CREATE TRIGGER profile_changed AFTER UPDATE OF profile ON users BEGIN ${syncSelections} END;
  `);
  const track = await db.prepare("INSERT INTO tracks VALUES (?, ?, ?)");
  for (const [id, label] of Object.entries(tracks)) await track.run(id, label, interests[id] ?? null);
  const goal = await db.prepare("INSERT INTO goals (id, label) VALUES (?, ?)");
  for (const [id, label] of Object.entries(goals)) await goal.run(id, label);
  const tag = await db.prepare("INSERT INTO tags (id, label, kind) VALUES (?, ?, ?)");
  for (const [kind, pool] of Object.entries({ languages, frameworks })) {
    for (const [id, label] of Object.entries(pool)) await tag.run(id, label, kind);
  }
}

export async function migrateManagedOptions(db: Database) {
  await db.exec(`
    ALTER TABLE tags ADD COLUMN enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0, 1));
    ALTER TABLE goals ADD COLUMN enabled INTEGER NOT NULL DEFAULT 1 CHECK(enabled IN (0, 1));
  `);
}

export function createProfiles(db: Database) {
  async function pool(sql: string) {
    return await (await db.prepare(sql)).all() as Options["identity"];
  }
  async function options(): Promise<Options> {
    return {
      experience, proficiency,
      identity: await pool("SELECT id, identity_label AS label FROM tracks WHERE identity_label IS NOT NULL"),
      interests: await pool("SELECT id, interest_label AS label FROM tracks WHERE interest_label IS NOT NULL"),
      goals: await pool("SELECT id, label FROM goals WHERE enabled = 1"),
      languages: await pool("SELECT id, label FROM tags WHERE kind = 'languages' AND enabled = 1 AND id <> 'no-language'"),
      frameworks: await pool("SELECT id, label FROM tags WHERE kind = 'frameworks' AND enabled = 1 AND id <> 'no-framework'"),
    };
  }

  async function managedOptions(): Promise<ManagedOptions> {
    type Row = { id: string; label: string; enabled: number };
    const tags = await db.prepare(`SELECT id, label, enabled FROM tags
      WHERE kind = ? AND id NOT IN ('no-language', 'no-framework') ORDER BY label COLLATE NOCASE, id`);
    const goals = await db.prepare("SELECT id, label, enabled FROM goals ORDER BY label COLLATE NOCASE, id");
    const normalize = (rows: Row[]) => rows.map(row => ({ ...row, enabled: row.enabled === 1 }));
    return {
      languages: normalize(await tags.all("languages") as Row[]),
      frameworks: normalize(await tags.all("frameworks") as Row[]),
      goals: normalize(await goals.all() as Row[]),
    };
  }

  async function createOption(group: OptionGroup, { label, enabled }: OptionFields) {
    const id = label.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase()
      .replaceAll("+", " plus ").replaceAll("#", " sharp ")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80).replace(/-$/, "")
      || `option-${crypto.randomUUID()}`;
    if (!optionKey.safeParse(id).success) return false;

    if (group === "goals") {
      return Boolean(await (await db.prepare(`INSERT INTO goals (id, label, enabled)
        SELECT ?1, ?2, ?3 WHERE NOT EXISTS (SELECT 1 FROM goals WHERE label = ?2 COLLATE NOCASE)
        ON CONFLICT(id) DO NOTHING RETURNING id`)).get(id, label, Number(enabled)));
    }

    // An existing topic can become selectable while keeping its content associations.
    return Boolean(await (await db.prepare(`INSERT INTO tags (id, label, kind, enabled)
      SELECT ?1, ?2, ?3, ?4 WHERE NOT EXISTS (SELECT 1 FROM tags WHERE kind = ?3 AND label = ?2 COLLATE NOCASE)
      ON CONFLICT(id) DO UPDATE SET label = excluded.label, kind = excluded.kind, enabled = excluded.enabled
      WHERE tags.kind = 'topic' RETURNING id`)).get(id, label, group, Number(enabled)));
  }

  async function updateOption(group: OptionGroup, id: string, { label, enabled }: OptionFields) {
    if (group === "goals") {
      return Boolean(await (await db.prepare(`UPDATE goals SET label = ?2, enabled = ?3 WHERE id = ?1
        AND NOT EXISTS (SELECT 1 FROM goals AS other WHERE other.id <> ?1 AND other.label = ?2 COLLATE NOCASE)
        RETURNING id`)).get(id, label, Number(enabled)));
    }
    return Boolean(await (await db.prepare(`UPDATE tags SET label = ?2, enabled = ?3 WHERE id = ?1 AND kind = ?4
      AND NOT EXISTS (SELECT 1 FROM tags AS other WHERE other.id <> ?1 AND other.kind = ?4 AND other.label = ?2 COLLATE NOCASE)
      RETURNING id`)).get(id, label, Number(enabled), group));
  }

  async function profile(user: string): Promise<Profile | null> {
    const row = await (await db.prepare(`SELECT identity, profile,
      (SELECT json_group_array(track_id) FROM user_interests WHERE user_id = users.id) AS interests,
      (SELECT json_group_array(goal_id) FROM user_goals JOIN goals ON goals.id = goal_id
        WHERE user_id = users.id AND goals.enabled = 1) AS goals,
      (SELECT json_group_array(tag_id) FROM user_tags JOIN tags ON tags.id = tag_id
        WHERE user_id = users.id AND kind = 'languages' AND tags.enabled = 1 AND tag_id <> 'no-language') AS languages,
      (SELECT json_group_array(tag_id) FROM user_tags JOIN tags ON tags.id = tag_id
        WHERE user_id = users.id AND kind = 'frameworks' AND tags.enabled = 1 AND tag_id <> 'no-framework') AS frameworks
      FROM users WHERE id = ?`)).get(user) as Record<string, string> | undefined;
    if (!row) return null;
    const { experience, proficiency } = JSON.parse(row.profile);
    return {
      identity: row.identity ?? "", experience, proficiency,
      interests: JSON.parse(row.interests), goals: JSON.parse(row.goals),
      languages: JSON.parse(row.languages), frameworks: JSON.parse(row.frameworks),
    };
  }

  async function saveProfile(user: string, input: Profile) {
    const pools = await options();
    for (const key of Object.keys(pools) as (keyof Profile)[]) {
      const ids = new Set(pools[key].map(option => option.id));
      const value = input[key];
      if (!(Array.isArray(value) ? value : [value]).every(id => ids.has(id))) return false;
    }
    const { identity, ...profile } = input;
    await (await db.prepare(`INSERT INTO users (id, identity, profile) VALUES (?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET identity = excluded.identity, profile = excluded.profile`))
      .run(user, identity, JSON.stringify(profile));
    return true;
  }

  return { profile, options, saveProfile, managedOptions, createOption, updateOption };
}
