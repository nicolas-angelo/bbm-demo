import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";

import { JobList, PageIntro } from "@/components/learning-views";
import { jobPostings } from "@/lib/learning";

export const metadata: Metadata = { title: "Job Postings" };

export default async function JobsPage() {
  await auth.protect();

  return (
    <div className="flex flex-col gap-7">
      <PageIntro title="Job Postings" description="Browse sample engineering roles, from your first position to senior opportunities." />
      <JobList jobs={jobPostings} />
    </div>
  );
}
