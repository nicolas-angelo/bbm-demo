import { SignIn } from "@clerk/nextjs";
import { Terminal } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";
import { signInPath } from "@/lib/navigation";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex items-center justify-between gap-4 border-b px-5 py-3 sm:px-8">
        <Link href="/" prefetch={false} className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Terminal className="size-4" aria-hidden="true" />
          </span>
          BBM
        </Link>
        <ThemeToggle />
      </header>
      <main className="grid flex-1 place-items-center px-4 py-10">
        <Suspense fallback={<Skeleton className="h-96 w-full max-w-sm" aria-label="Loading sign-in form" />}>
          <SignIn withSignUp path={signInPath} />
        </Suspense>
      </main>
    </div>
  );
}
