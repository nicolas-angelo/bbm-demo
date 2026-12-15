import { z } from "zod";

export const stages = ["saved", "applied", "screening", "interviewing", "offer", "accepted", "rejected", "withdrawn"] as const;
export type Stage = (typeof stages)[number];
export const stageLabels: Record<Stage, string> = {
  saved: "Saved",
  applied: "Applied",
  screening: "Screening",
  interviewing: "Interviewing",
  offer: "Offer",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export const interviewKinds = ["recruiter", "coding", "system-design", "behavioral", "other"] as const;
export type InterviewKind = (typeof interviewKinds)[number];
export const interviewLabels: Record<InterviewKind, string> = {
  recruiter: "Recruiter screen",
  coding: "Coding",
  "system-design": "System design",
  behavioral: "Behavioral",
  other: "Other",
};

export const trackerId = z.uuid();

const optionalText = (max: number) => z.string().trim().max(max).nullable();
const companyWebsite = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const website = value.trim();
  if (!website) return null;
  return /^[a-z][a-z\d+.-]*:\/\//i.test(website) ? website : `https://${website}`;
}, z.url({ protocol: /^https?$/, hostname: z.regexes.domain, normalize: true })
  .max(2048)
  .refine((value) => {
    const url = URL.parse(value);
    return url !== null && !url.username && !url.password;
  })
  .nullable()
  .optional());

export const applicationFields = z.strictObject({
  company: z.string().trim().min(1).max(160),
  companyWebsite,
  role: z.string().trim().min(1).max(160),
  jobUrl: z.url({ protocol: /^https?$/ }).max(2048).nullable(),
  stage: z.enum(stages),
  appliedOn: z.iso.date().nullable(),
  nextAction: optionalText(240),
  followUpOn: z.iso.date().nullable(),
  recruiterName: optionalText(160),
  recruiterEmail: z.email().max(254).nullable(),
  notes: optionalText(8000),
});

export const newApplication = applicationFields.extend({ id: trackerId, postingId: optionalText(100) });

export const interviewFields = z.strictObject({
  name: z.string().trim().min(1).max(160),
  kind: z.enum(interviewKinds),
  scheduledOn: z.iso.date().nullable(),
  notes: optionalText(8000),
});

export const newInterview = interviewFields.extend({ id: trackerId });

export type ApplicationFields = z.infer<typeof applicationFields>;
export type NewApplication = z.infer<typeof newApplication>;
export type InterviewFields = z.infer<typeof interviewFields>;
export type NewInterview = z.infer<typeof newInterview>;
export type Interview = InterviewFields & { id: string };
export type ApplicationSummary = Pick<ApplicationFields, "company" | "role" | "stage" | "appliedOn" | "nextAction" | "followUpOn"> & {
  companyWebsite: string | null;
  id: string;
  postingId: string | null;
  updatedAt: string;
};
export type Application = ApplicationFields & ApplicationSummary & {
  interviews: Interview[];
  history: { stage: Stage; changedAt: string }[];
};
