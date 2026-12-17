import { headers } from "next/headers";
import { Suspense, type ReactNode } from "react";

import { AdminSidebar } from "@/components/admin-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { adminOrigins, adminPath } from "@/lib/admin-routing";
import { requireAdmin } from "@/lib/require-admin";

async function AdminShell({ children }: { children: ReactNode }) {
  await requireAdmin();
  const origins = adminOrigins((await headers()).get("host"));

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AdminSidebar basePath={origins?.isAdminHost ? "" : adminPath} dashboardHref={origins?.dashboard ?? "/"} />
        <SidebarInset className="min-w-0">
          <header className="flex h-15 items-center justify-between gap-4 border-b px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <SidebarTrigger aria-label="Toggle admin sidebar" />
              <span className="font-semibold">BBM Admin</span>
            </div>
            <ThemeToggle />
          </header>
          <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <Suspense><AdminShell>{children}</AdminShell></Suspense>;
}
