import { IconTerminal2 } from "@tabler/icons-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { safeOnboardingReturnTo } from "@/lib/onboarding";
import { getTracksOptions, getTracksProfile } from "@/lib/profile";

import { OnboardingWizard } from "./wizard";

export const metadata: Metadata = { title: "Personalization" };

async function Preferences({ searchParams }: Pick<PageProps<"/onboarding">, "searchParams">) {
  const [profile, options, params] = await Promise.all([
    getTracksProfile(),
    getTracksOptions(),
    searchParams,
  ]);
  const returnTo = safeOnboardingReturnTo(typeof params.returnTo === "string" ? params.returnTo : null);

  return <OnboardingWizard profile={profile} options={options} returnTo={returnTo} />;
}

export default function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <span className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <IconTerminal2 className="size-4" aria-hidden="true" />
            </span>
            BBM
          </span>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-8 sm:px-8 sm:pt-14 sm:pb-10">
        <Suspense fallback={<Skeleton className="h-96 w-full" aria-label="Loading personalization" />}>
          <Preferences searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}
