import { HeaderAccount } from "@/components/sidebar-account";
import { SidebarTrigger } from "@/components/ui/sidebar";

export function LearnAppBar() {
  return (
    <header aria-label="Learning" className="flex h-14 shrink-0 items-center justify-between gap-3 border-b bg-background px-3 md:px-5">
      <SidebarTrigger aria-label="Toggle course sidebar" size="icon" />
      <HeaderAccount />
    </header>
  );
}
