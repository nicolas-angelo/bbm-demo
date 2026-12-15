import type { Metadata } from "next";
import { Suspense } from "react";

import { ContentViewNav } from "@/components/content-view-nav";
import { JobList, PageIntro } from "@/components/learning-views";
import { TrackPosting } from "@/components/tracker/track-posting";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { contentMode, listContent, type ContentSearchParams } from "@/lib/learning";
import { navigation } from "@/lib/navigation";
import { listApplications, TrackerError } from "@/lib/tracker";

export const metadata: Metadata = { title: "Job Postings" };

export default function JobsPage({ searchParams }: { searchParams: ContentSearchParams }) {
  return (
    <div className="flex flex-col gap-7">
      <PageIntro title="Job Postings" description="Browse sample engineering roles, from your first position to senior opportunities." />
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" role="status" aria-label="Loading job postings" />}>
        <TrackedJobList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TrackedJobList({ searchParams }: { searchParams: ContentSearchParams }) {
  const mode = await contentMode(searchParams);
  const [jobs, applications] = await Promise.all([
    listContent("jobs", mode),
    listApplications().catch((error: unknown) => {
      if (error instanceof TrackerError) return [];
      throw error;
    }),
  ]);
  const tracked = new Map(applications.map((item) => [item.postingId, item.id]));

  return (
    <div className="flex flex-col gap-4">
      <ContentViewNav href={navigation.jobs.href} mode={mode} />
      {jobs.length ? (
        <JobList jobs={jobs} renderAction={(job) => (
          <TrackPosting postingId={job.id} applicationId={tracked.get(job.id)} />
        )} />
      ) : (
        <Empty className="border">
          <EmptyHeader><EmptyTitle>No job postings to show</EmptyTitle></EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
