"use client";

import { useReverification, useUser } from "@clerk/nextjs";
import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { IconBrandLinkedin } from "@tabler/icons-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";

export function LinkedInConnect({ accountId, disabled }: { accountId?: string; disabled?: boolean }) {
  const { user, isLoaded } = useUser();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const connect = useReverification(async () => {
    if (!user) return;
    const redirectUrl = window.location.origin + window.location.pathname;
    const account = user.externalAccounts.find((account) => account.id === accountId);
    if (accountId && !account) throw new Error("LinkedIn account is unavailable.");
    return account
      ? account.reauthorize({ redirectUrl })
      : user.createExternalAccount({ strategy: "oauth_linkedin_oidc", redirectUrl });
  });

  async function start() {
    setPending(true);
    setError("");
    try {
      const account = await connect();
      if (!account) return;
      const url = account.verification?.externalVerificationRedirectURL;
      if (url) {
        window.location.assign(url.href);
        return;
      }
      if (account.verification?.status === "verified") {
        window.location.reload();
        return;
      }
      setError(account.verification?.error?.longMessage ?? "Couldn’t connect LinkedIn. Please try again.");
    } catch (error) {
      setError(isClerkAPIResponseError(error)
        ? error.errors[0]?.longMessage ?? "Couldn’t connect LinkedIn. Please try again."
        : "Couldn’t connect LinkedIn. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button type="button" variant={accountId ? "outline" : "default"} disabled={disabled || !isLoaded || pending} onClick={start}>
        <IconBrandLinkedin data-icon="inline-start" aria-hidden="true" />
        {pending ? "Opening LinkedIn…" : accountId ? "Reconnect LinkedIn" : "Connect LinkedIn"}
      </Button>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
