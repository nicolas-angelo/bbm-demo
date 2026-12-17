import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { navigation } from "@/lib/navigation";
import { onboardingHref, safePersonalizationReturnTo } from "@/lib/onboarding";
import { getTracksOptions, getTracksProfile } from "@/lib/profile";

import { PersonalizationSettings } from "./settings";

export const metadata: Metadata = { title: "Personalization" };

type SettingsPageProps = PageProps<"/dashboard/settings/personalization">;

async function Settings({ searchParams }: Pick<SettingsPageProps, "searchParams">) {
  const [profile, options, params] = await Promise.all([getTracksProfile(), getTracksOptions(), searchParams]);
  if (!profile) redirect(onboardingHref(navigation.personalization.href));

  const returnTo = safePersonalizationReturnTo(typeof params.returnTo === "string" ? params.returnTo : null);
  return <PersonalizationSettings profile={profile} options={options} returnTo={returnTo} />;
}

export default function PersonalizationPage({ searchParams }: SettingsPageProps) {
  return (
    <section className="flex max-w-4xl flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Personalization</h1>
      <Suspense fallback={<Skeleton className="h-56 w-full" role="status" aria-label="Loading personalization settings" />}>
        <Settings searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
