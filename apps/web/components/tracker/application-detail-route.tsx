import { trackerId } from "@repo/shared";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageIntro } from "@/components/learning-views";
import { ApplicationDetail, ApplicationDetailSheet } from "@/components/tracker/application-detail";
import { CompanyMedia } from "@/components/tracker/company-media";
import { buttonVariants } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { navigation } from "@/lib/navigation";
import { readApplication, TrackerError } from "@/lib/tracker";

export type ApplicationDetailParams = { params: Promise<{ applicationId: string }> };

export function ApplicationDetailRoute(props: ApplicationDetailParams & { inSheet?: boolean }) {
  return (
    <Suspense fallback={props.inSheet ? null : <Skeleton className="h-48 w-full rounded-xl" role="status"><span className="sr-only">Loading application</span></Skeleton>}>
      <ApplicationDetailContent {...props} />
    </Suspense>
  );
}

async function ApplicationDetailContent({ params, inSheet }: ApplicationDetailParams & { inSheet?: boolean }) {
  const { applicationId } = await params;
  if (!trackerId.safeParse(applicationId).success) notFound();

  const result = await readApplication(applicationId).catch((error: unknown) => {
    if (!(error instanceof TrackerError)) throw error;
    if (error.status === 404) notFound();
    return error;
  });
  if (result instanceof TrackerError) {
    return (
      <Empty className="border bg-card">
        <EmptyHeader><EmptyTitle>Application unavailable</EmptyTitle><EmptyDescription>{result.message}</EmptyDescription></EmptyHeader>
        <Link href={navigation.tracker.href} className={buttonVariants({ variant: "outline" })}>Back to tracker</Link>
      </Empty>
    );
  }

  await connection();
  const requestId = crypto.randomUUID();
  if (inSheet) return <ApplicationDetailSheet key={result.id} application={result} requestId={requestId} />;

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <Link href={navigation.tracker.href} className={buttonVariants({ variant: "outline", className: "self-start" })}>Back to tracker</Link>
      <header className="flex items-center gap-3">
        <CompanyMedia website={result.companyWebsite} />
        <div className="min-w-0 wrap-anywhere">
          <PageIntro title={result.role} description={result.company} />
        </div>
      </header>
      <ApplicationDetail key={result.id} application={result} requestId={requestId} />
    </div>
  );
}
