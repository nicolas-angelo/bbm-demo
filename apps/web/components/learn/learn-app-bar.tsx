import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { HeaderAccount } from "@/components/sidebar-account";
import { buttonVariants } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { navigation } from "@/lib/navigation";

export function LearnAppBar({ withSidebar = false }: { withSidebar?: boolean }) {
  return (
    <header aria-label="Learning" className="flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-background px-3 md:px-5">
      <div className="flex items-center gap-1">
        <Link href={navigation.dashboard.href} className={buttonVariants({ variant: "ghost" })}>
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Dashboard
        </Link>
        {withSidebar && <SidebarTrigger aria-label="Toggle course modules" size="icon" />}
      </div>
      <HeaderAccount />
    </header>
  );
}
