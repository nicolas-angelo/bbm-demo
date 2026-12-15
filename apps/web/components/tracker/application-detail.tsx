"use client";

import { interviewLabels, stageLabels, type Application, type InterviewKind } from "@bbm/tracker";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { CompanyMedia } from "@/components/tracker/company-media";
import { ApplicationForm, InterviewForm } from "@/components/tracker/forms";
import { Badge } from "@/components/ui/badge";
import { Item, ItemContent, ItemTitle } from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { applicationDetailPath } from "@/lib/navigation";
import { formatTrackerDate } from "@/lib/tracker-date";
import { cn } from "@/lib/utils";

const prepLinks: Partial<Record<InterviewKind, string>> = {
  coding: "/interviews#coding",
  "system-design": "/interviews#system-design",
  behavioral: "/interviews#behavioral",
};

type ApplicationDetailProps = { application: Application; requestId: string };

export function ApplicationDetailSheet(props: ApplicationDetailProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [formRevision, setFormRevision] = useState(0);
  const dismiss = () => {
    // The router can keep intercepted content mounted after navigating back.
    setFormRevision((revision) => revision + 1);
    router.back();
  };

  if (pathname !== applicationDetailPath(props.application.id)) return null;

  return (
    <Sheet open onOpenChange={(open) => { if (!open) dismiss(); }}>
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader className="border-b pr-12">
          <Item className="flex-nowrap border-0 p-0">
            <CompanyMedia website={props.application.companyWebsite} />
            <ItemContent className="min-w-0 gap-0.5">
              <ItemTitle className="line-clamp-none"><SheetTitle className="break-words">{props.application.role}</SheetTitle></ItemTitle>
              <SheetDescription data-slot="item-description" className="break-words">{props.application.company}</SheetDescription>
            </ItemContent>
          </Item>
        </SheetHeader>
        <ApplicationDetail key={formRevision} {...props} onCancel={dismiss} />
      </SheetContent>
    </Sheet>
  );
}

export function ApplicationDetail({
  application,
  requestId,
  onCancel,
}: ApplicationDetailProps & { onCancel?: () => void }) {
  return (
    <Tabs defaultValue="company" className={cn("gap-0", onCancel && "min-h-0 flex-1")}>
      <div className={cn("shrink-0 py-4", onCancel && "border-b px-4 sm:px-6")}>
        <TabsList aria-label="Application details" className="grid w-full grid-cols-2 md:w-64">
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="interviews">Interviews</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="company" keepMounted className="min-h-0">
        <ApplicationForm application={application} onCancel={onCancel} />
      </TabsContent>
      <TabsContent value="interviews" keepMounted className={cn("min-h-0", onCancel && "overflow-y-auto px-4 py-5 sm:px-6")}>
        <section className="flex flex-col gap-3" aria-label="Interview rounds">
          <h2 className="text-base font-semibold">Interview rounds</h2>
          {application.interviews.length === 0 && <p className="text-sm text-muted-foreground">No interview rounds recorded.</p>}
          {application.interviews.map((round) => {
            const prep = prepLinks[round.kind];
            return (
              <details key={round.id} className="rounded-xl border px-3 py-2">
                <summary className="cursor-pointer break-words text-sm font-medium">
                  {round.name} <span className="font-normal text-muted-foreground">· {interviewLabels[round.kind]}{round.scheduledOn && ` · ${formatTrackerDate(round.scheduledOn)}`}</span>
                </summary>
                <div className="flex flex-col gap-3 pt-3">
                  {prep && <Link href={prep} className="w-fit text-sm font-medium underline underline-offset-4">Practice {interviewLabels[round.kind].toLowerCase()}</Link>}
                  <InterviewForm applicationId={application.id} round={round} />
                </div>
              </details>
            );
          })}
          <details className="rounded-xl border px-3 py-2">
            <summary className="cursor-pointer text-sm font-medium">Add interview round</summary>
            <div className="pt-3">
              <InterviewForm key={application.interviews.length} applicationId={application.id} requestId={requestId} />
            </div>
          </details>
        </section>
        <Separator className="my-5" />
        <section className="flex flex-col gap-3" aria-label="Stage history">
          <h2 className="text-base font-semibold">Stage history</h2>
          <ol className="divide-y rounded-xl border">
            {application.history.map((event, index) => (
              <li key={index} className="flex items-center justify-between gap-2 px-3 py-2">
                <Badge variant="secondary">{stageLabels[event.stage]}</Badge>
                <time dateTime={event.changedAt} className="text-xs text-muted-foreground">{formatTrackerDate(event.changedAt)}</time>
              </li>
            ))}
          </ol>
        </section>
      </TabsContent>
    </Tabs>
  );
}
