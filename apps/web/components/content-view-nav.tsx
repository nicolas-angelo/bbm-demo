import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { ContentMode } from "@/lib/learning";

const views = [
  { mode: "recommended", label: "Recommended" },
  { mode: "all", label: "All" },
] as const;

export function ContentViewNav({ href, mode }: { href: string; mode: ContentMode }) {
  return (
    <nav aria-label="Content view" className="flex w-fit items-center gap-1 rounded-lg bg-muted p-1">
      {views.map((view) => (
        <Link
          key={view.mode}
          href={view.mode === "all" ? `${href}?mode=all` : href}
          aria-current={mode === view.mode ? "page" : undefined}
          scroll={false}
          className={buttonVariants({ size: "sm", variant: mode === view.mode ? "outline" : "ghost" })}
        >
          {view.label}
        </Link>
      ))}
    </nav>
  );
}
