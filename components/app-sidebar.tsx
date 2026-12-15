"use client";

import { BookOpen, BriefcaseBusiness, ChevronRight, LayoutDashboard, ListChecks, Sparkles, Terminal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { SidebarAccount } from "@/components/sidebar-account";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { courseLinks, navigation } from "@/lib/navigation";

const dashboardLink = { ...navigation.dashboard, icon: LayoutDashboard };
const secondaryLinks = [
  { ...navigation.jobs, icon: BriefcaseBusiness },
  { ...navigation.interviews, icon: ListChecks },
  { ...navigation.assistant, icon: Sparkles },
];

function NavLink({ item }: { item: typeof dashboardLink }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const current = pathname === item.href;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        render={<Link href={item.href} aria-current={current ? "page" : undefined} onNavigate={() => setOpenMobile(false)} />}
        isActive={current}
        tooltip={item.label}
      >
        <item.icon />
        <span className="group-data-[collapsible=icon]:sr-only">{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function CoursesNav() {
  const pathname = usePathname();
  const { isMobile, state, setOpenMobile } = useSidebar();
  const [open, setOpen] = useState(true);
  const inCourses = courseLinks.some((link) => link.href === pathname);
  const label = navigation.courses.label;

  if (!isMobile && state === "collapsed") {
    return (
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton isActive={inCourses} tooltip={label} aria-label={label} />}>
            <BookOpen />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" sideOffset={8}>
            {courseLinks.map((link) => (
              <DropdownMenuItem
                key={link.href}
                render={<Link href={link.href} aria-current={pathname === link.href ? "page" : undefined} />}
              >
                {link.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    );
  }

  return (
    <Collapsible render={<SidebarMenuItem />} open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger render={<SidebarMenuButton isActive={inCourses} className="group/courses" />}>
        <BookOpen />
        <span>{label}</span>
        <ChevronRight className="ml-auto transition-transform group-data-panel-open/courses:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {courseLinks.map((link) => (
            <SidebarMenuSubItem key={link.href}>
              <SidebarMenuSubButton
                isActive={pathname === link.href}
                render={<Link href={link.href} aria-current={pathname === link.href ? "page" : undefined} onNavigate={() => setOpenMobile(false)} />}
              >
                {link.label}
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader className="pb-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href={navigation.dashboard.href} onNavigate={() => setOpenMobile(false)} />} tooltip="BBM">
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <Terminal className="size-5" aria-hidden="true" />
              </span>
              <span className="font-semibold tracking-tight group-data-[collapsible=icon]:sr-only">BBM</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Main navigation">
          <SidebarGroup>
            <SidebarMenu>
              <NavLink item={dashboardLink} />
              <CoursesNav />
              {secondaryLinks.map((item) => <NavLink key={item.href} item={item} />)}
            </SidebarMenu>
          </SidebarGroup>
        </nav>
      </SidebarContent>
      <SidebarAccount />
    </Sidebar>
  );
}
