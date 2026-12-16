import { blankResume, mergeLinkedInProfile, type Resume } from "@repo/shared/resume";
import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";

import { ResumeEditor } from "@/components/resume/resume-editor";
import { backendRequest } from "@/lib/backend";
import { importLinkedInResume, linkedInAccount } from "@/lib/linkedin-resume";

export const metadata: Metadata = { title: "Resume Builder" };

export default async function ResumeBuilderPage() {
  await auth.protect();
  const user = await currentUser();
  const account = user && linkedInAccount(user);

  let stored: Resume | null;
  try {
    stored = await backendRequest<Resume | null>("/resume", {}, "Resume Builder");
  } catch {
    return (
      <main className="mx-auto flex max-w-3xl flex-col gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Resume Builder</h1>
        <p role="alert" className="text-sm text-destructive">Couldn’t load your resume. Refresh the page to try again.</p>
      </main>
    );
  }

  const imported = !stored && user && account ? await importLinkedInResume(user, account) : null;
  const draft = {
    ...blankResume,
    fullName: [account?.firstName ?? user?.firstName, account?.lastName ?? user?.lastName].filter(Boolean).join(" ").slice(0, 200),
    email: account?.emailAddress || user?.primaryEmailAddress?.emailAddress || "",
  };
  return (
    <ResumeEditor
      accountId={account?.externalAccountId ?? account?.id}
      initialResume={stored ?? mergeLinkedInProfile(draft, imported?.profile ?? {})}
      initialNotice={imported?.notice}
      reconnectInitially={imported?.reconnect}
    />
  );
}
