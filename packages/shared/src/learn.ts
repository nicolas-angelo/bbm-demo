import { z } from "zod";

export const learningSlug = z.string().min(1).max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .refine((slug) => slug !== "new", "Choose a slug other than new.");

function parseWebUrl(value: string) {
  try {
    const url = new URL(value);
    return /^(https?:)$/.test(url.protocol) && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

export function getVimeoVideo(value: string): { id: string; hash: string | null } | null {
  const url = parseWebUrl(value);
  if (!url || url.port) return null;

  let match: RegExpMatchArray | null = null;
  if (url.hostname === "player.vimeo.com") {
    match = url.pathname.match(/^\/video\/(\d{1,16})\/?$/);
  } else if (url.hostname === "vimeo.com" || url.hostname === "www.vimeo.com") {
    match = url.pathname.match(/^\/(\d{1,16})(?:\/([a-zA-Z0-9]{1,64}))?\/?$/)
      ?? url.pathname.match(/^\/(?:channels\/[\w-]+|groups\/[\w-]+\/videos|showcase\/\d+\/video)\/(\d{1,16})\/?$/);
  }

  if (!match) return null;
  const hash = url.searchParams.get("h") ?? match[2] ?? null;
  if (hash !== null && !/^[a-zA-Z0-9]{1,64}$/.test(hash)) return null;
  return { id: match[1], hash };
}

export function getYouTubeVideoId(value: string): string | null {
  const url = parseWebUrl(value);
  if (!url || url.port) return null;

  let id: string | null = null;
  if (url.hostname === "youtu.be") {
    id = url.pathname.match(/^\/([^/]+)\/?$/)?.[1] ?? null;
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
    id = url.pathname === "/watch"
      ? url.searchParams.get("v")
      : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1] ?? null;
  }
  return id !== null && /^[\w-]{11}$/.test(id) ? id : null;
}

export const videoSource = z.strictObject({
  type: z.enum(["asset", "vimeo", "youtube"]),
  url: z.string().trim().min(1).max(4096),
}).refine(({ type, url }) => {
  switch (type) {
    case "vimeo": return getVimeoVideo(url) !== null;
    case "youtube": return getYouTubeVideoId(url) !== null;
    case "asset": return parseWebUrl(url)?.protocol === "https:";
  }
}, { path: ["url"], message: "Enter a video URL that matches the selected source." });

const title = z.string().trim().min(1).max(120);
const description = z.string().trim().min(1).max(500);
export const learningDetails = z.strictObject({ title, description });
export const lessonNotes = z.string().max(20000);
export const moduleNotesUpdate = z.strictObject({ body: lessonNotes });
export const moduleProgressUpdate = z.strictObject({
  started: z.literal(true).optional(),
  completed: z.literal(true).optional(),
});

export const courseTaxonomy = z.strictObject({
  categories: z.array(z.string().trim().min(1).max(80)).max(20).refine(ids => new Set(ids).size === ids.length),
  trackIds: z.array(z.string().min(1).max(80)).max(30).refine(ids => new Set(ids).size === ids.length),
});
export const coursePublication = z.strictObject({ published: z.boolean() });

export const newCourse = z.strictObject({
  slug: learningSlug.optional(),
  ...learningDetails.shape,
  ...courseTaxonomy.shape,
});

export const newCourseModule = z.strictObject({
  slug: learningSlug.optional(),
  ...learningDetails.shape,
  body: lessonNotes.default(""),
  durationMinutes: z.number().int().min(1).max(600).nullable().default(null),
  video: videoSource,
});

export type VideoSource = z.infer<typeof videoSource>;
export type LearningDetails = z.infer<typeof learningDetails>;
export type NewCourse = z.infer<typeof newCourse>;
export type CourseTaxonomy = z.infer<typeof courseTaxonomy>;
export type CourseOptions = { categories: string[]; tracks: { id: string; label: string }[] };
export type NewCourseModule = z.infer<typeof newCourseModule>;
export type CourseModule = NewCourseModule & { slug: string };
export type CourseSummary = Omit<NewCourse, "slug"> & {
  slug: string;
  category: string;
  published: boolean;
  coverImage: string | null;
  canEdit: boolean;
  moduleCount: number;
};
export type Course = CourseSummary & { modules: CourseModule[] };
export type CourseProgress = CourseSummary & {
  completedModules: number;
  resumeModuleSlug: string;
};
