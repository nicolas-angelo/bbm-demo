import type { InterviewPlacementOptions } from "@repo/shared/tracks";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Item, ItemActions, ItemContent, ItemGroup, ItemTitle } from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";
import { backendRequest } from "@/lib/backend";
import { listContent } from "@/lib/learning";
import { requireAdmin } from "@/lib/require-admin";

import { InterviewPlacementEditor } from "./category-editor";

export const metadata: Metadata = { title: "Manage interview prep" };

function truncateDescription(description: string) {
  const characters = Array.from(description);
  return characters.length > 180 ? `${characters.slice(0, 179).join("").trimEnd()}…` : description;
}

async function InterviewPrep() {
  await requireAdmin();
  const [prompts, { categories, tracks, audiences }] = await Promise.all([
    listContent("interviews", "all"),
    backendRequest<InterviewPlacementOptions>("/admin/interviews/options", {}, "interview placement"),
  ]);
  const trackLabels = new Map(tracks.map(({ id, label }) => [id, label]));

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Interview Prep</h1>
        <p className="text-sm text-muted-foreground">Manage prompt categories and who sees each prompt in recommendations.</p>
      </header>
      {prompts.length ? (
        <ItemGroup aria-label="Interview prompts">
          {prompts.map(prompt => {
            const audience = audiences[prompt.id] ?? { everyone: false, trackIds: [] };
            return (
              <Item key={prompt.id} role="listitem" variant="outline">
                <ItemContent className="min-w-40">
                  <ItemTitle className="wrap-anywhere">{prompt.title}</ItemTitle>
                  <p className="text-sm text-muted-foreground">{truncateDescription(prompt.description)}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {prompt.categories.map(category => <Badge key={category} variant="secondary">{category}</Badge>)}
                    {!prompt.categories.length && <Badge variant="outline">Uncategorized</Badge>}
                    <Badge variant="outline">{prompt.difficulty}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs text-muted-foreground">Recommended for</span>
                    {audience.everyone ? <Badge variant="outline">Everyone</Badge> : audience.trackIds.map(id => (
                      <Badge key={id} variant="outline">{trackLabels.get(id) ?? id}</Badge>
                    ))}
                    {!audience.everyone && !audience.trackIds.length && <Badge variant="outline">No tracks assigned</Badge>}
                  </div>
                </ItemContent>
                <ItemActions className="flex-wrap">
                  <InterviewPlacementEditor slug={prompt.id} title={prompt.title} assigned={prompt.categories} available={categories} tracks={tracks} audience={audience} />
                </ItemActions>
              </Item>
            );
          })}
        </ItemGroup>
      ) : (
        <Empty className="border"><EmptyHeader><EmptyTitle>No published prompts</EmptyTitle></EmptyHeader></Empty>
      )}
    </div>
  );
}

export default function AdminInterviewsPage() {
  return <Suspense fallback={<Skeleton className="h-52 w-full" role="status" aria-label="Loading interview prompts" />}><InterviewPrep /></Suspense>;
}
