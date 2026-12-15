import "server-only";

import type { CourseSummary } from "@repo/shared/learn";
import type { Article, Job, Prompt } from "@repo/shared/tracks";

import { BackendError, backendRequest } from "@/lib/backend";

export type ContentMode = "recommended" | "all";
export type ContentSearchParams = Promise<{ mode?: string | string[] }>;

type ContentItems = {
  articles: Article;
  courses: CourseSummary;
  interviews: Prompt;
  jobs: Job;
};

export async function contentMode(searchParams: ContentSearchParams): Promise<ContentMode> {
  return (await searchParams).mode === "all" ? "all" : "recommended";
}

export function listContent<K extends keyof ContentItems>(
  kind: K,
  mode: ContentMode = "recommended",
  limit?: number,
): Promise<ContentItems[K][]> {
  const query = new URLSearchParams({ mode });
  if (limit !== undefined) query.set("limit", String(limit));

  return backendRequest(`/tracks/content/${kind}?${query}`, {}, kind);
}

async function getContent<K extends "articles" | "jobs">(kind: K, id: string): Promise<ContentItems[K] | null> {
  try {
    return await backendRequest(`/tracks/${kind}/${encodeURIComponent(id)}`, {}, kind);
  } catch (error) {
    if (error instanceof BackendError && error.status === 404) return null;
    throw error;
  }
}

export function getJobPosting(id: string) {
  return getContent("jobs", id);
}

export function getArticle(id: string) {
  return getContent("articles", id);
}
