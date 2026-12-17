import { z } from "zod";

const selection = z.string().min(1).max(80);
const choices = z.array(selection).max(64).refine(values => new Set(values).size === values.length);

export const profileSchema = z.strictObject({
  experience: selection,
  identity: selection,
  languages: choices,
  frameworks: choices,
  proficiency: selection,
  interests: choices,
  goals: choices,
});

export type Profile = z.infer<typeof profileSchema>;
export type Options = Record<keyof Profile, { id: string; label: string }[]>;

export const contentQuery = z.object({
  kind: z.enum(["jobs", "interviews", "articles", "courses"]),
  mode: z.enum(["recommended", "all"]).default("recommended"),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export type ContentQuery = z.infer<typeof contentQuery>;
export const optionGroup = z.enum(["languages", "frameworks", "goals"]);
export const optionKey = z.string().max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .refine(id => id !== "no-language" && id !== "no-framework");
export const optionFields = z.strictObject({
  label: z.string().trim().min(1).max(80),
  enabled: z.boolean(),
});
export type OptionGroup = z.infer<typeof optionGroup>;
export type OptionFields = z.infer<typeof optionFields>;
export type ManagedOption = OptionFields & { id: string };
export type ManagedOptions = Record<OptionGroup, ManagedOption[]>;
export function categoryKey(name: string) {
  return name.trim().normalize("NFC").toLowerCase();
}

export const interviewCategories = z.array(z.string().trim().min(1).max(80)).max(20)
  .refine(names => new Set(names.map(categoryKey)).size === names.length);

const interviewAudience = z.strictObject({
  everyone: z.boolean(),
  trackIds: choices,
}).refine(({ everyone, trackIds }) => everyone ? trackIds.length === 0 : trackIds.length > 0);
export const interviewPlacement = z.strictObject({ categories: interviewCategories, audience: interviewAudience });
export type InterviewAudience = z.infer<typeof interviewAudience>;
export type InterviewPlacement = z.infer<typeof interviewPlacement>;
export type InterviewPlacementOptions = {
  categories: string[];
  tracks: Options["identity"];
  audiences: Record<string, InterviewAudience>;
};

export type Job = { id: string; title: string; company: string; location: string; type: string };
export type Prompt = {
  id: string;
  title: string;
  description: string;
  category: string;
  categories: string[];
  difficulty: string;
  checkpoints: string[];
};
export type Article = {
  id: string;
  title: string;
  category: string;
  coverImage: string;
  body: string;
  minutes: number;
};
