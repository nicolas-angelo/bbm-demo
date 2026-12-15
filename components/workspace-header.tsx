"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeMenu } from "@/components/theme-menu";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { courseLinks, navigation } from "@/lib/navigation";

export function WorkspaceHeader() {
  const pathname = usePathname();
  const page = Object.values(navigation).find((item) => item.href === pathname);
  const inCourses = courseLinks.some((item) => item.href === pathname);

  return (
    <header className="flex h-15 shrink-0 items-center justify-between gap-3 border-b px-4 sm:px-6">
      <div className="flex items-center gap-2 sm:gap-3">
        <SidebarTrigger />
        <Separator orientation="vertical" className="data-vertical:h-4 data-vertical:self-auto" />
        <Breadcrumb>
          <BreadcrumbList>
            {inCourses && (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href={navigation.courses.href} />}>{navigation.courses.label}</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </>
            )}
            <BreadcrumbItem><BreadcrumbPage>{page?.label ?? "BBM"}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <ThemeMenu />
    </header>
  );
}
