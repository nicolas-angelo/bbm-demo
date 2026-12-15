import { blankResume, mergeLinkedInProfile, type Resume } from "@bbm/tracker/resume";
import { auth, currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";

import { LinkedInConnect } from "@/components/resume/linkedin-connect";
import { ResumeEditor } from "@/components/resume/resume-editor";
import { backendRequest } from "@/lib/backend";
import { importLinkedInResume, linkedInAccount } from "@/lib/linkedin-resume";

export const metadata: Metadata = { title: "Resume Builder" };

export default async function ResumeBuilderPage() {
  await auth.protect();
  const user = await currentUser();
  const account = user && linkedInAccount(user);

  if (!user || !account) {
    return (
      <main className="mx-auto grid min-h-[65vh] max-w-xl place-items-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Resume Builder</h1>
          <p className="text-sm text-muted-foreground">Connect LinkedIn to start building your resume.</p>
          <LinkedInConnect />
        </div>
      </main>
    );
  }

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

  const imported = stored ? null : await importLinkedInResume(user, account);
  const draft = {
    ...blankResume,
    fullName: [account.firstName, account.lastName].filter(Boolean).join(" ").slice(0, 200),
    email: account.emailAddress ?? "",
  };
  return (
    <ResumeEditor
      accountId={account.externalAccountId ?? account.id}
      initialResume={stored ?? mergeLinkedInProfile(draft, imported?.profile ?? {})}
      initialNotice={imported?.notice}
      reconnectInitially={imported?.reconnect}
    />
  );
}
