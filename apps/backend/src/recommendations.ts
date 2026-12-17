import type { ContentQuery, Profile } from "@repo/shared/tracks";
import type { createLearningStore } from "./learn-store";
import type { Database, createProfiles } from "./profiles";
import { tables } from "./tracks";

const scoring = {
  identity: 50,
  interest: 25,
  goal: 15,
  experience: 10,
  proficiency: 5,
  skill: 5,
  maxSkills: 3,
  explorationPosition: 3,
} as const;

type Candidate = {
  id: number;
  slug: string;
  general: number;
  experience: string | null;
  proficiency: string | null;
  tracks: string;
  goals: string;
  tags: string;
};

function matches(entry: Candidate, profile: Profile | null) {
  const reasons: string[] = [];
  const tracks: string[] = JSON.parse(entry.tracks);
  const goals: string[] = JSON.parse(entry.goals);
  const tags: string[] = JSON.parse(entry.tags);
  const identity = !!profile && tracks.includes(profile.identity);
  const interest = profile?.interests.find(id => tracks.includes(id));
  const goal = profile?.goals.find(id => goals.includes(id));
  const skills = profile ? [...profile.languages, ...profile.frameworks].filter(id => tags.includes(id)) : [];
  let score = 0;
  if (identity) {
    reasons.push("identity");
    score += scoring.identity;
  }
  if (interest) {
    reasons.push("interest:" + interest);
    score += scoring.interest;
  }
  if (goal) {
    reasons.push("goal:" + goal);
    score += scoring.goal;
  }
  if (entry.experience === profile?.experience) {
    reasons.push("experience");
    score += scoring.experience;
  }
  if (entry.proficiency === profile?.proficiency) {
    reasons.push("proficiency");
    score += scoring.proficiency;
  }
  for (const skill of skills.slice(0, scoring.maxSkills)) {
    reasons.push("skill:" + skill);
    score += scoring.skill;
  }
  return { ...entry, identity, interest, score, reasons };
}

function rank(rows: Candidate[], profile: Profile | null, query: ContentQuery) {
  const ranked = rows.map(row => matches(row, profile));
  if (query.mode === "all") return ranked;
  const results = ranked.filter(row => row.identity || row.interest || row.general)
    .sort((a, b) => b.score - a.score || a.id - b.id);
  // Keep one role match first and let another pathway surface in the first three.
  const primary = results.findIndex(row => row.identity);
  if (primary > 0) results.unshift(...results.splice(primary, 1));
  const explore = results.findIndex(row => row.interest && !row.identity);
  const slot = Math.min(scoring.explorationPosition, query.limit ?? scoring.explorationPosition) - 1;
  if (slot > 0 && explore > slot) results.splice(slot, 0, ...results.splice(explore, 1));
  return results;
}

export function createRecommendations(
  db: Database,
  profiles: ReturnType<typeof createProfiles>,
  learning: ReturnType<typeof createLearningStore>,
) {
  async function readItem(kind: "articles" | "jobs", slug: string) {
    const row = await (await db.prepare(`SELECT data FROM content JOIN ${tables[kind]} ON content_id = id
      WHERE kind = ? AND slug = ? AND published = 1`)).get(kind, slug) as { data: string } | undefined;
    return row ? { ...JSON.parse(row.data), id: slug } : null;
  }

  async function discover(user: string, query: ContentQuery) {
    const { kind, limit } = query;
    const profile = query.mode === "recommended" ? await profiles.profile(user) : null;
    const rows = await (await db.prepare(`SELECT id, slug, general, experience, proficiency,
      (SELECT json_group_array(track_id) FROM content_tracks WHERE content_id = content.id) AS tracks,
      (SELECT json_group_array(tag_id) FROM content_tags WHERE content_id = content.id) AS tags,
      (SELECT json_group_array(goal_id) FROM content_goals WHERE content_id = content.id) AS goals
      FROM content WHERE kind = ? AND published = 1 ORDER BY id`)).all(kind) as Candidate[];
    const ranked = rank(rows, profile, query);
    if (kind === "courses") {
      const courses = await learning.listCourses();
      const available = new Map(courses.map(course => [course.slug, course]));
      const results = ranked.flatMap(({ slug, reasons }) => {
        const course = available.get(slug);
        return course ? [{ ...course, reasons }] : [];
      });
      return results.slice(0, limit);
    }
    const selected = ranked.slice(0, limit);
    const categoryColumn = kind === "interviews" ? `,
      (SELECT json_group_array(category_id) FROM (
        SELECT category_id FROM content_categories JOIN categories ON categories.id = category_id
        WHERE content_id = interview_prompts.content_id AND categories.enabled = 1
        ORDER BY category_id <> json_extract(interview_prompts.data, '$.category'), category_id COLLATE NOCASE
      )) AS categories,
      EXISTS (SELECT 1 FROM content_categories WHERE content_id = interview_prompts.content_id) AS hasCategoryLinks` : "";
    const payloads = await (await db.prepare(`SELECT content_id, data${categoryColumn} FROM ${tables[kind]}
      WHERE content_id IN (SELECT value FROM json_each(?))`))
      .all(JSON.stringify(selected.map(row => row.id))) as { content_id: number; data: string; categories?: string; hasCategoryLinks?: number }[];
    const byId = new Map(payloads.map(row => [row.content_id, row]));
    return selected.flatMap(({ id, slug, reasons }) => {
      const row = byId.get(id);
      if (!row) return [];
      const item = JSON.parse(row.data);
      if (row.categories !== undefined) {
        const categories: string[] = JSON.parse(row.categories);
        item.categories = row.hasCategoryLinks || !item.category ? categories : [item.category];
        item.category = item.categories[0] ?? "";
      }
      return [{ ...item, id: slug, reasons }];
    });
  }

  return { readItem, discover };
}
