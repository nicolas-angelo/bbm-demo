import { z } from "zod";

const resumeMonth = z.string().regex(/^(?:[0-9]{4}-(?:0[1-9]|1[0-2]))?$/);
export const resumePosition = z.object({
  id: z.string().min(1).max(160),
  company: z.string().trim().max(200),
  title: z.string().trim().max(200),
  location: z.string().trim().max(200),
  startMonth: resumeMonth,
  endMonth: resumeMonth,
  description: z.string().trim().max(4000),
});

export const resumeFields = z.object({
  fullName: z.string().trim().max(200),
  email: z.string().trim().max(254).refine((email) => !email || z.email().safeParse(email).success),
  headline: z.string().trim().max(250),
  bio: z.string().trim().max(5000),
  linkedinProfileUrl: z.string().max(2048).regex(/^https:\/\/www\.linkedin\.com\/in\/[^/?#]+$/).optional(),
  positions: z.array(resumePosition).max(50).refine((positions) =>
    new Set(positions.map((position) => position.id)).size === positions.length
  ),
});

export type Resume = z.infer<typeof resumeFields>;
export type ResumePosition = z.infer<typeof resumePosition>;
export type LinkedInProfile = Partial<Omit<Resume, "positions">> & { positions?: ResumePosition[] };

export const blankResume: Resume = {
  fullName: "",
  email: "",
  headline: "",
  bio: "",
  positions: [],
};

export function mergeLinkedInProfile(resume: Resume, profile: LinkedInProfile): Resume {
  const { positions, ...details } = profile;
  const byId = new Map(resume.positions.map((position) => [position.id, position]));
  for (const position of positions ?? []) {
    const existing = byId.get(position.id);
    byId.set(position.id, existing ? {
      ...position,
      company: position.company || existing.company,
      title: position.title || existing.title,
      location: position.location || existing.location,
      startMonth: position.startMonth || existing.startMonth,
      description: position.description || existing.description,
    } : position);
  }
  return { ...resume, ...details, positions: [...byId.values()].slice(0, 50) };
}
