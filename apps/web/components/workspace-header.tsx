"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/theme-toggle";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { courseLinks, navigation, toolLinks, toolsLabel } from "@/lib/navigation";

export function WorkspaceHeader() {
  const pathname = usePathname();
  const isApplication = pathname.startsWith(`${navigation.tracker.href}/`);
  const learningPath = pathname.startsWith(`${navigation.learn.href}/`) ? pathname.slice(navigation.learn.href.length + 1).split("/") : [];
  const learningLabel = learningPath[2] === "notes" ? "Edit lesson notes"
    : learningPath[1] === "new" ? "New module" : learningPath[0] === "new" ? "New course"
    : learningPath.length === 1 ? "Course overview" : "Module";
  const page = isApplication ? { label: "Application details" } : learningPath.length
    ? { label: learningLabel }
    : Object.values(navigation).find((item) => item.href === pathname);
  const parent = isApplication ? navigation.tracker : learningPath.length ? navigation.catalog : courseLinks.some((item) => item.href === pathname)
    ? navigation.courses
    : pathname === navigation.tracker.href ? { href: navigation.jobs.href, label: "Jobs" } : null;

  return (
    <header className="flex h-15 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6">
      <div className="flex items-center gap-2 sm:gap-3">
        <SidebarTrigger />
        <Separator orientation="vertical" className="data-vertical:h-4 data-vertical:self-auto" />
        <Breadcrumb>
          <BreadcrumbList>
            {parent && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href={parent.href} />}>{parent.label}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            {toolLinks.some((item) => item.href === pathname) && (
              <>
                <BreadcrumbItem>{toolsLabel}</BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem><BreadcrumbPage>{page?.label ?? "BBM"}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <ThemeToggle />
    </header>
  );
}
