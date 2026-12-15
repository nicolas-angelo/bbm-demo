"use client";

import { BookOpen, BriefcaseBusiness, ChevronRight, LayoutDashboard, ListChecks, Sparkles, Terminal, Wrench } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";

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
import { courseLinks, jobLinks, navigation, toolLinks, toolsLabel } from "@/lib/navigation";

const dashboardLink = { ...navigation.dashboard, icon: LayoutDashboard };
const secondaryLinks = [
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

function NavSubmenu({ label, links, icon: Icon }: { label: string; links: typeof courseLinks; icon: typeof BookOpen }) {
  const pathname = usePathname();
  const { isMobile, state, setOpenMobile } = useSidebar();
  const [open, setOpen] = useState(true);
  const activeLink = (href: string) => href === pathname
    || (href === navigation.catalog.href && pathname.startsWith(`${navigation.learn.href}/`));
  const active = links.some((link) => activeLink(link.href));

  if (!isMobile && state === "collapsed") {
    return (
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger render={<SidebarMenuButton isActive={active} tooltip={label} aria-label={label} />}>
            <Icon />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" sideOffset={8}>
            {links.map((link) => (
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
      <CollapsibleTrigger render={<SidebarMenuButton isActive={active} className="group/submenu" />}>
        <Icon />
        <span>{label}</span>
        <ChevronRight className="ml-auto transition-transform group-data-panel-open/submenu:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {links.map((link) => (
            <SidebarMenuSubItem key={link.href}>
              <SidebarMenuSubButton
                isActive={activeLink(link.href)}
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
          <Suspense fallback={null}>
            <SidebarGroup>
              <SidebarMenu>
                <NavLink item={dashboardLink} />
                <NavSubmenu label={navigation.courses.label} links={courseLinks} icon={BookOpen} />
                <NavSubmenu label="Jobs" links={jobLinks} icon={BriefcaseBusiness} />
                <NavSubmenu label={toolsLabel} links={toolLinks} icon={Wrench} />
                {secondaryLinks.map((item) => <NavLink key={item.href} item={item} />)}
              </SidebarMenu>
            </SidebarGroup>
          </Suspense>
        </nav>
      </SidebarContent>
      <SidebarAccount />
    </Sidebar>
  );
}
