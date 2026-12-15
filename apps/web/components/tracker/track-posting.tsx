"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import { trackPosting } from "@/app/(dashboard)/jobs/tracker/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { applicationDetailPath } from "@/lib/navigation";

export function TrackPosting({ postingId, applicationId }: { postingId: string; applicationId?: string }) {
  const [state, action, pending] = useActionState(trackPosting.bind(null, postingId), {});
  const router = useRouter();
  useEffect(() => {
    if (state.applicationId) router.push(applicationDetailPath(state.applicationId), { scroll: false });
  }, [router, state.applicationId]);

  if (applicationId) {
    return <Link href={applicationDetailPath(applicationId)} className={buttonVariants({ variant: "outline" })}>View in tracker</Link>;
  }

  return (
    <form action={action} className="flex flex-col items-start gap-1">
      <Button variant="outline" type="submit" disabled={pending}>{pending ? "Tracking…" : "Track this job"}</Button>
      {state.error && <p role="alert" className="max-w-56 text-xs text-destructive">{state.error}</p>}
    </form>
  );
}
