"use client";

import { interviewLabels, stageLabels, type Application, type InterviewKind } from "@repo/shared";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { CompanyMedia } from "@/components/tracker/company-media";
import { ApplicationForm, InterviewForm } from "@/components/tracker/forms";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Item, ItemContent, ItemTitle } from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { applicationDetailPath } from "@/lib/navigation";
import { formatTrackerDate } from "@/lib/tracker-date";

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
    <ApplicationForm
      application={application}
      onCancel={onCancel}
      interviews={<ApplicationInterviews application={application} requestId={requestId} />}
    />
  );
}

function ApplicationInterviews({ application, requestId }: ApplicationDetailProps) {
  return (
    <>
      <section className="flex flex-col gap-3" aria-label="Interview rounds">
        <h2 className="text-base font-semibold">Interview rounds</h2>
        {application.interviews.length === 0 && <p className="text-sm text-muted-foreground">No interview rounds recorded.</p>}
        {application.interviews.map((round) => {
          const prep = prepLinks[round.kind];
          return (
            <InterviewRoundCard
              key={round.id}
              title={<>{round.name} <span className="font-normal text-muted-foreground">· {interviewLabels[round.kind]}{round.scheduledOn && ` · ${formatTrackerDate(round.scheduledOn)}`}</span></>}
            >
              <InterviewForm applicationId={application.id} round={round}>
                {prep && <Link href={prep} className="w-fit text-sm font-medium underline underline-offset-4">Practice {interviewLabels[round.kind].toLowerCase()}</Link>}
              </InterviewForm>
            </InterviewRoundCard>
          );
        })}
        <InterviewRoundCard title="Add interview round">
          <InterviewForm key={application.interviews.length} applicationId={application.id} requestId={requestId} />
        </InterviewRoundCard>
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
    </>
  );
}

function InterviewRoundCard({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <Collapsible>
      <Card className="gap-0 p-0">
        <CardHeader className="p-0">
          <CollapsibleTrigger className="group/round flex w-full cursor-pointer items-start gap-2 px-4 py-3 text-left text-sm font-medium focus-visible:outline-ring focus-visible:-outline-offset-2">
            <ChevronRight className="mt-0.5 size-4 shrink-0 transition-transform group-aria-expanded/round:rotate-90" aria-hidden="true" />
            <span className="min-w-0 wrap-anywhere">{title}</span>
          </CollapsibleTrigger>
        </CardHeader>
        <CollapsibleContent keepMounted className="w-full">
          {children}
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
