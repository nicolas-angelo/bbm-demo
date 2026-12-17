import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WorkspaceHeader } from "@/components/workspace-header";
import { onboardingHref, workspacePathHeader } from "@/lib/onboarding";
import { getTracksProfile } from "@/lib/profile";
import { hasAdminAccess } from "@/lib/require-admin";

async function DashboardShell({ children }: { children: ReactNode }) {
  const profile = await getTracksProfile();
  if (!profile?.identity) {
    const requestHeaders = await headers();
    redirect(onboardingHref(requestHeaders.get(workspacePathHeader) ?? "/"));
  }
  const showAdminLink = await hasAdminAccess().catch(() => false);

  return (
    <TooltipProvider>
      <SidebarProvider className="h-dvh min-h-0 overflow-hidden">
        <AppSidebar showAdminLink={showAdminLink} />
        <SidebarInset className="min-w-0 overflow-hidden">
          <Suspense fallback={<div className="h-15 shrink-0 border-b" />}><WorkspaceHeader /></Suspense>
          <div className="min-h-0 flex-1 overflow-y-auto" data-slot="dashboard-content">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-8 xl:px-10">
              {children}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

export default function DashboardLayout({ children, sheet }: { children: ReactNode; sheet: ReactNode }) {
  return (
    <Suspense>
      <DashboardShell>{children}{sheet}</DashboardShell>
    </Suspense>
  );
}
