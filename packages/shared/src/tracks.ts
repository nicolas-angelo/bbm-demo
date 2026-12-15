import { z } from "zod";

const selection = z.string().min(1).max(80);
const choices = z.array(selection).max(64).refine(values => new Set(values).size === values.length);
const skills = (empty: string) => choices.refine(values =>
  values.length > 0 && (values.length === 1 || !values.includes(empty))
);

export const profileSchema = z.strictObject({
  experience: selection,
  identity: selection,
  languages: skills("no-language"),
  frameworks: skills("no-framework"),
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
export type Job = { id: string; title: string; company: string; location: string; type: string };
export type Prompt = {
  id: string;
  title: string;
  description: string;
  category: string;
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
