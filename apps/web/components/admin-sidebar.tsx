"use client";

import { IconArrowLeft, IconBooks, IconDashboard, IconGitBranch, IconMessages } from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/ui/sidebar";

const sections = [
  { path: "", label: "Overview", icon: IconDashboard },
  { path: "/courses", label: "Courses", icon: IconBooks },
  { path: "/interviews", label: "Interview Prep", icon: IconMessages },
  { path: "/tracks", label: "Onboarding options", icon: IconGitBranch },
];

export function AdminSidebar({ basePath, dashboardHref }: { basePath: string; dashboardHref: string }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const coursesHref = `${basePath}/courses`;
  const inCourse = pathname.startsWith(`${coursesHref}/`);
  const backLabel = inCourse ? "Back to courses" : "Back to dashboard";
  const backLink = inCourse ? <Link href={coursesHref} onNavigate={() => setOpenMobile(false)} /> : <a href={dashboardHref} />;

  return (
    <Sidebar variant="inset" collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              aria-label={backLabel}
              title={backLabel}
              render={backLink}
            >
              <IconArrowLeft aria-hidden="true" />
              <span>{backLabel}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Admin workspace">
          <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                {sections.map(({ path, label, icon: Icon }) => {
                  const href = basePath + path || "/";
                  const active = pathname === href || Boolean(path && pathname.startsWith(href + "/"));
                  return (
                    <SidebarMenuItem key={label}>
                      <SidebarMenuButton
                        isActive={active}
                        aria-label={label}
                        title={label}
                        render={<Link href={href} aria-current={active ? "page" : undefined} onNavigate={() => setOpenMobile(false)} />}
                      >
                        <Icon aria-hidden="true" />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}
