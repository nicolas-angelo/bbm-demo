import type { ManagedOptions } from "@repo/shared/tracks";
import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { backendRequest } from "@/lib/backend";
import { requireAdmin } from "@/lib/require-admin";

import { OptionTags } from "./option-tags";

export const metadata: Metadata = { title: "Onboarding options" };

async function OptionsEditor() {
  await requireAdmin();
  const options = await backendRequest<ManagedOptions>("/admin/tracks/options", {}, "onboarding options");
  return <OptionTags options={options} />;
}

export default function AdminTracksPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Onboarding options</h1>
        <p className="text-sm text-muted-foreground">Manage the languages, frameworks, and goals engineers can choose.</p>
      </header>
      <Suspense fallback={<Skeleton className="h-36 w-full" role="status" aria-label="Loading onboarding options" />}>
        <OptionsEditor />
      </Suspense>
    </div>
  );
}
