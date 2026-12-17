import "server-only";

import type { Profile } from "@repo/shared/tracks";
import { cacheLife } from "next/cache";
import { SaxesParser } from "saxes";

export type ExternalArticle = {
  url: string;
  title: string;
  source: string;
  coverImage?: string;
  minutes?: number;
};

type Candidate = ExternalArticle & { canonicalUrl: string; tags: string[] };
type Topic = { tag: string; terms: string[] };

const topics: Record<string, Topic> = {
  frontend: { tag: "react", terms: ["react", "frontend", "front-end", "web performance", "javascript", "typescript"] },
  backend: { tag: "backend", terms: ["backend", "back-end", "postgres", "database", "distributed systems", "api design"] },
  fullstack: { tag: "webdev", terms: ["full stack", "fullstack", "web development", "web architecture", "typescript"] },
  platform: { tag: "devops", terms: ["infrastructure", "devops", "kubernetes", "observability", "platform engineering"] },
  product: { tag: "productivity", terms: ["product engineering", "product development", "product team", "product engineers"] },
  ai: { tag: "ai", terms: ["artificial intelligence", "ai", "llm", "agentic", "coding agent", "machine learning"] },
  fde: { tag: "ai", terms: ["forward deployed", "customer engineering", "integration", "production ai"] },
  security: { tag: "cybersecurity", terms: ["cybersecurity", "security", "vulnerability", "authorization", "secure"] },
  devrel: { tag: "devrel", terms: ["developer relations", "devrel", "developer advocate", "developer advocacy", "developer experience"] },
  founding: { tag: "startup", terms: ["startup", "founder", "founding engineer", "early stage"] },
  exploring: { tag: "career", terms: ["career", "hiring", "interview", "developer jobs"] },
};

const interviewTopic = { tag: "interview", terms: ["interview", "hiring", "coding round", "coding challenge"] };

const publications = [
  { source: "The Pragmatic Engineer · Substack", url: "https://newsletter.pragmaticengineer.com/feed" },
  { source: "Elevate · Substack", url: "https://addyo.substack.com/feed" },
];

function publicHttpsUrl(value: unknown): URL | undefined {
  if (typeof value !== "string" || value.length > 2048) return;

  try {
    const url = new URL(value);
    if (url.protocol === "https:" && !url.username && !url.password && !url.port) return url;
  } catch {
    return;
  }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value === "object" && value && !Array.isArray(value)) return value as Record<string, unknown>;
}

function textMetadata(value: unknown) {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 200) : "";
}

function coverImage(value: unknown) {
  const image = publicHttpsUrl(value);
  if (image?.hostname === "media2.dev.to" && image.pathname.startsWith("/dynamic/image/")) return image.href;
}

async function fetchMetadata(url: string, accept: string) {
  const response = await fetch(url, {
    headers: { accept },
    redirect: "error",
    signal: AbortSignal.timeout(2500),
  });
  if (!response.ok || !response.body) return;

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const maxBytes = 2 * 1024 * 1024;
  let bytes = 0;
  let result = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return result + decoder.decode();
      bytes += value.length;
      if (bytes > maxBytes) return;
      result += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel();
  }
}

async function devArticles(tag: string): Promise<Candidate[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
  const params = new URLSearchParams({ tag, per_page: "12", top: "60" });
  try {
    const body = await fetchMetadata(`https://dev.to/api/articles?${params}`, "application/json");
    if (!body) return [];
    const data: unknown = JSON.parse(body);
    if (!Array.isArray(data)) return [];

    return data.slice(0, 12).flatMap(value => {
      const item = asRecord(value);
      const title = textMetadata(item?.title);
      const url = publicHttpsUrl(item?.url);
      if (!title || !url || url.origin !== "https://dev.to" || !/^\/[^/]+\/[^/]+\/?$/.test(url.pathname)) return [];

      const minutes = item?.reading_time_minutes;
      return [{
        title,
        url: url.href,
        canonicalUrl: publicHttpsUrl(item?.canonical_url)?.href ?? url.href,
        source: "DEV Community",
        coverImage: coverImage(item?.cover_image),
        tags: Array.isArray(item?.tag_list) ? item.tag_list.map(textMetadata) : [tag],
        minutes: typeof minutes === "number" && Number.isInteger(minutes) && minutes >= 1 && minutes <= 180 ? minutes : undefined,
      }];
    });
  } catch {
    return [];
  }
}

type RssEntry = { title: string; link: string; categories: string[]; coverImage?: string };
const rssFields = ["title", "link", "category"] as const;
type RssField = typeof rssFields[number];

function parseRss(xml: string): RssEntry[] {
  const entries: RssEntry[] = [];
  const path: string[] = [];
  let item: RssEntry | undefined;
  let field: RssField | undefined;
  let value = "";
  const parser = new SaxesParser();
  parser.on("doctype", () => {
    throw new Error("Unexpected document type in RSS feed");
  });
  parser.on("opentag", ({ name, attributes }) => {
    path.push(name);
    if (path.length === 3 && path[0] === "rss" && path[1] === "channel" && name === "item") {
      item = { title: "", link: "", categories: [] };
    } else if (item && path.length === 4) {
      if (name === "enclosure" && !item.coverImage && /^image\/(?:jpeg|png|webp|gif|avif)$/i.test(attributes.type ?? "")) {
        const image = publicHttpsUrl(attributes.url);
        if (image?.hostname === "substackcdn.com" && /^\/image\/(?:fetch|youtube)\//.test(image.pathname)) {
          item.coverImage = image.href;
        }
      }
      field = rssFields.find(allowed => allowed === name);
      value = "";
    }
  });
  const append = (text: string) => {
    if (field && value.length < 2048) value += text.slice(0, 2048 - value.length);
  };
  parser.on("text", append);
  parser.on("cdata", append);
  parser.on("closetag", () => {
    if (item && path.length === 4 && field) {
      if (field === "category") item.categories.push(textMetadata(value));
      else item[field] = value.trim();
      field = undefined;
    }
    if (item && path.length === 3) {
      entries.push(item);
      item = undefined;
    }
    path.pop();
  });
  parser.write(xml).close();
  return entries.slice(0, 35);
}

async function publicationEntries(url: string): Promise<RssEntry[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
  try {
    const body = await fetchMetadata(url, "application/rss+xml, application/xml");
    return body ? parseRss(body) : [];
  } catch {
    return [];
  }
}

function normalizedWords(text: string) {
  return ` ${text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
}

async function substackArticles(publication: typeof publications[number], terms: string[]): Promise<Candidate[]> {
  const entries = await publicationEntries(publication.url);
  const origin = new URL(publication.url).origin;
  return entries.flatMap(entry => {
    const url = publicHttpsUrl(entry.link);
    const title = textMetadata(entry.title);
    const searchable = normalizedWords([title, ...entry.categories].join(" "));
    if (!title || !url || url.origin !== origin || !url.pathname.startsWith("/p/")
      || !terms.some(term => searchable.includes(term))) return [];

    return [{ title, url: url.href, canonicalUrl: url.href, source: publication.source, coverImage: entry.coverImage, tags: entry.categories }];
  });
}

function canonicalKey(value: string) {
  const url = new URL(value);
  return url.hostname.replace(/^www\./, "") + url.pathname.replace(/\/$/, "");
}

function isSpecializedAi(entry: Candidate) {
  const title = normalizedWords(entry.title);
  const topics = normalizedWords([entry.title, ...entry.tags].join(" "));
  const ai = /\b(?:ai|genai|generativeai|artificial intelligence|llms?|large language models?|machine ?learning|deep learning|agentic|coding agents?|aiagents?|chatgpt|codex|claude(?: code)?|copilot|vibe coding|model context protocol|mcp servers?|rag|langchain|openai)\b/;
  const interview = /\b(?:interviews?|coding rounds?|coding assessments?|technical screens?)\b/;
  return ai.test(topics) && !interview.test(title);
}

export async function recommendedExternalArticles(profile: Profile | null): Promise<ExternalArticle[]> {
  const identity = profile?.identity ?? "";
  const allowsSpecializedAi = [identity, ...(profile?.interests ?? [])].some(track => track === "ai" || track === "fde");
  const primary = Object.hasOwn(topics, identity) ? topics[identity] : topics.exploring;
  const interest = profile?.interests
    .filter(id => Object.hasOwn(topics, id))
    .map(id => topics[id])
    .find(topic => topic.tag !== primary.tag);
  const related = interest ?? (profile?.goals.includes("interviews") && primary.tag !== interviewTopic.tag ? interviewTopic : undefined);
  const terms = [...primary.terms, ...(related?.terms ?? [])].map(normalizedWords);
  const [dev, ...remaining] = await Promise.all([
    devArticles(primary.tag),
    ...publications.map(publication => substackArticles(publication, terms)),
    ...(related ? [devArticles(related.tag)] : []),
  ]);
  const sources = [dev, ...remaining];
  const results: ExternalArticle[] = [];
  const seenUrls = new Set<string>();
  const seenTitles = new Set<string>();
  const rounds = Math.max(...sources.map(source => source.length));

  // Alternate sources so a single feed cannot take every slot when others have matches.
  for (let index = 0; index < rounds; index++) {
    for (const source of sources) {
      const entry = source[index];
      if (!entry || (!allowsSpecializedAi && isSpecializedAi(entry))) continue;
      const urlKey = canonicalKey(entry.canonicalUrl);
      const titleKey = normalizedWords(entry.title);
      if (seenUrls.has(urlKey) || seenTitles.has(titleKey)) continue;
      seenUrls.add(urlKey);
      seenTitles.add(titleKey);
      const { url, title, source: attribution, coverImage, minutes } = entry;
      results.push({ url, title, source: attribution, coverImage, minutes });
      if (results.length === 5) return results;
    }
  }
  return results;
}
