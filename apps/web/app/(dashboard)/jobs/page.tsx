import type { Metadata } from "next";
import { Suspense } from "react";

import { JobList, PageIntro } from "@/components/learning-views";
import { TrackPosting } from "@/components/tracker/track-posting";
import { Skeleton } from "@/components/ui/skeleton";
import { jobPostings } from "@/lib/learning";
import { listApplications, TrackerError } from "@/lib/tracker";

export const metadata: Metadata = { title: "Job Postings" };

export default function JobsPage() {
  return (
    <div className="flex flex-col gap-7">
      <PageIntro title="Job Postings" description="Browse sample engineering roles, from your first position to senior opportunities." />
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" role="status"><span className="sr-only">Loading job postings</span></Skeleton>}>
        <TrackedJobList />
      </Suspense>
    </div>
  );
}

async function TrackedJobList() {
  const applications = await listApplications().catch((error: unknown) => {
    if (error instanceof TrackerError) return [];
    throw error;
  });
  const tracked = new Map(applications.map((item) => [item.postingId, item.id]));

  return (
    <JobList jobs={jobPostings} renderAction={(job) => (
      <TrackPosting postingId={job.id} applicationId={tracked.get(job.id)} />
    )} />
  );
}
