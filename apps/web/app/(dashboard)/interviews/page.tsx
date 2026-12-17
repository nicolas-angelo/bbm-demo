import type { Metadata } from "next";
import { Suspense } from "react";

import { ContentViewNav } from "@/components/content-view-nav";
import { PageIntro } from "@/components/learning-views";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { contentMode, listContent, type ContentSearchParams } from "@/lib/learning";
import { navigation } from "@/lib/navigation";

export const metadata: Metadata = { title: "Interview Prep" };

export default function InterviewsPage({ searchParams }: { searchParams: ContentSearchParams }) {
  return (
    <div className="flex flex-col gap-7">
      <PageIntro title="Interview Prep" description="Work through sample coding, system design, and behavioral interview questions." />
      <Suspense fallback={<Skeleton className="h-48 w-full" role="status" aria-label="Loading interview prompts" />}>
        <InterviewDirectory searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function InterviewDirectory({ searchParams }: { searchParams: ContentSearchParams }) {
  const mode = await contentMode(searchParams);
  const prompts = await listContent("interviews", mode);

  return (
    <div className="flex flex-col gap-4">
      <ContentViewNav href={navigation.interviews.href} mode={mode} />
      {prompts.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {prompts.map((prompt) => (
            <Card id={prompt.id} key={prompt.id}>
              <CardHeader className="gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {prompt.categories.map(category => <Badge key={category} variant="secondary">{category}</Badge>)}
                  <Badge variant="outline" className="capitalize">{prompt.difficulty}</Badge>
                </div>
                <CardTitle><h2>{prompt.title}</h2></CardTitle>
                <CardDescription>{prompt.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-2">
                <h3 className="text-sm font-medium">Points to cover</h3>
                <ul className="flex list-disc flex-col gap-2 ps-4 text-sm text-muted-foreground">
                  {prompt.checkpoints.map((checkpoint) => <li key={checkpoint}>{checkpoint}</li>)}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Empty className="border">
          <EmptyHeader><EmptyTitle>No interview prompts to show</EmptyTitle></EmptyHeader>
        </Empty>
      )}
    </div>
  );
}
