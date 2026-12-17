import type { Metadata } from "next";
import { Suspense } from "react";

import { requireAdmin } from "@/lib/require-admin";

export const metadata: Metadata = { title: "Admin" };

async function AdminHome() {
  await requireAdmin();
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold tracking-tight">Admin overview</h1>
      <p className="text-sm text-muted-foreground">Manage courses, review interview prompts, and edit onboarding options.</p>
    </div>
  );
}

export default function AdminPage() {
  return <Suspense><AdminHome /></Suspense>;
}
