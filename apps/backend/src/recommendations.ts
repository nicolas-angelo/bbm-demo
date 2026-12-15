import type { ContentQuery, Profile } from "@repo/shared/tracks";
import type { createLearningStore } from "./learn-store";
import type { Database, createProfiles } from "./profiles";
import { tables } from "./tracks";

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
    score += 50;
  }
  if (interest) {
    reasons.push("interest:" + interest);
    score += 25;
  }
  if (goal) {
    reasons.push("goal:" + goal);
    score += 15;
  }
  if (entry.experience === profile?.experience) {
    reasons.push("experience");
    score += 10;
  }
  if (entry.proficiency === profile?.proficiency) {
    reasons.push("proficiency");
    score += 5;
  }
  for (const skill of skills.slice(0, 3)) {
    reasons.push("skill:" + skill);
    score += 5;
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
  const slot = Math.min(2, (query.limit ?? 3) - 1);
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
      const courses = await learning.listCourses(user);
      const available = new Map(courses.map(course => [course.slug, course]));
      const results = ranked.flatMap(({ slug, reasons }) => {
        const course = available.get(slug);
        return course ? [{ ...course, reasons }] : [];
      });
      // Courses created by the user have no editorial metadata.
      if (query.mode === "all") {
        for (const course of courses) {
          if (course.canEdit) results.push({ ...course, reasons: [] });
        }
      }
      return results.slice(0, limit);
    }
    const selected = ranked.slice(0, limit);
    const payloads = await (await db.prepare(`SELECT content_id, data FROM ${tables[kind]}
      WHERE content_id IN (SELECT value FROM json_each(?))`))
      .all(JSON.stringify(selected.map(row => row.id))) as { content_id: number; data: string }[];
    const byId = new Map(payloads.map(row => [row.content_id, row.data]));
    return selected.flatMap(({ id, slug, reasons }) => {
      const data = byId.get(id);
      return data ? [{ ...JSON.parse(data), id: slug, reasons }] : [];
    });
  }

  return { readItem, discover };
}
