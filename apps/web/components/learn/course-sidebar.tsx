"use client";

import { ArrowLeft, BookOpen, Play } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar";
import { navigation } from "@/lib/navigation";

type CourseSidebarProps = {
  title?: string;
  courseHref?: string;
  modules?: { slug: string; title: string }[];
};

export function CourseSidebar({ title, courseHref, modules = [] }: CourseSidebarProps) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const isOverview = pathname === courseHref;

  return (
    <Sidebar>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton render={<Link href={navigation.dashboard.href} onClick={() => setOpenMobile(false)} />}>
              <ArrowLeft aria-hidden="true" />
              <span>Dashboard</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {title && <p className="px-2 py-2 font-heading text-sm font-semibold wrap-anywhere">{title}</p>}
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <nav aria-label="Course curriculum">
          {courseHref && <SidebarGroup>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={isOverview}
                    render={<Link href={courseHref} aria-current={isOverview ? "page" : undefined} onClick={() => setOpenMobile(false)} />}
                  >
                    <BookOpen aria-hidden="true" />
                    <span>Course overview</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>}
          {courseHref && modules.length > 0 && (
            <SidebarGroup>
              <SidebarGroupLabel>Modules</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {modules.map((module) => {
                    const href = `${courseHref}/${module.slug}`;
                    const active = pathname === href || pathname.startsWith(`${href}/`);
                    return (
                      <SidebarMenuItem key={module.slug}>
                        <SidebarMenuButton
                          isActive={active}
                          className="h-auto min-h-8 [&>span:last-child]:whitespace-normal"
                          render={<Link href={href} aria-current={active ? "page" : undefined} onClick={() => setOpenMobile(false)} />}
                        >
                          <Play aria-hidden="true" />
                          <span className="wrap-anywhere">{module.title}</span>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}
