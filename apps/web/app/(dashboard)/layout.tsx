import { auth } from "@clerk/nextjs/server";
import { Suspense, type ReactNode } from "react";

import { AppSidebar } from "@/components/app-sidebar";
import { CoursePlayerProvider } from "@/components/learn/course-player";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { WorkspaceHeader } from "@/components/workspace-header";

async function DashboardShell({ children }: { children: ReactNode }) {
  await auth.protect();

  return (
    <TooltipProvider>
      <SidebarProvider>
        <CoursePlayerProvider>
          <AppSidebar />
          <SidebarInset className="min-w-0">
            <Suspense fallback={<div className="h-15 shrink-0 border-b" />}><WorkspaceHeader /></Suspense>
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-8 xl:px-10">
              {children}
            </div>
          </SidebarInset>
        </CoursePlayerProvider>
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
