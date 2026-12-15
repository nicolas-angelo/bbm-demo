import { trackerId } from "@repo/shared";
import { auth } from "@clerk/nextjs/server";
import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { PageIntro } from "@/components/learning-views";
import { AddApplicationSheet } from "@/components/tracker/application-sheet";
import { ApplicationTable } from "@/components/tracker/application-table";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { applicationDetailPath } from "@/lib/navigation";
import { listApplications, TrackerError } from "@/lib/tracker";

export const metadata: Metadata = { title: "Application Tracker" };

type TrackerPageProps = {
  searchParams: Promise<{ application?: string | string[]; new?: string | string[] }>;
};

export default function ApplicationTrackerPage({ searchParams }: TrackerPageProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageIntro title="Application Tracker" description="Keep your roles, interview rounds, and follow-ups in one place." />
        <Link href="/jobs/tracker?new=1" scroll={false} className={buttonVariants({ className: "max-md:w-full" })}><Plus data-icon="inline-start" aria-hidden="true" />Add application</Link>
      </div>
      <Suspense fallback={<Skeleton className="h-48 w-full rounded-xl" role="status"><span className="sr-only">Loading applications</span></Skeleton>}>
        <TrackerContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function TrackerContent({ searchParams }: TrackerPageProps) {
  await auth.protect();
  const query = await searchParams;
  const id = typeof query.application === "string" ? query.application : undefined;
  if (id) {
    if (!trackerId.safeParse(id).success) notFound();
    redirect(applicationDetailPath(id));
  }

  let applications;
  try {
    applications = await listApplications();
  } catch (error) {
    if (!(error instanceof TrackerError)) throw error;
    return (
      <Empty className="border bg-card"><EmptyHeader><EmptyTitle>Tracker unavailable</EmptyTitle><EmptyDescription>{error.message}</EmptyDescription></EmptyHeader></Empty>
    );
  }

  return (
    <>
      <ApplicationTable applications={applications} />
      {query.new === "1" && <AddApplicationSheet requestId={crypto.randomUUID()} />}
    </>
  );
}
