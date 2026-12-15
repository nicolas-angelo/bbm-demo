import { LibraryBig } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { navigation } from "@/lib/navigation";

export default function LearnLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-6 sm:gap-8">
      <nav aria-label="Learning" className="border-b pb-4">
        <Link href={navigation.catalog.href} className="inline-flex min-w-0 items-center gap-2.5 rounded-sm text-sm font-semibold hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <LibraryBig className="size-4" aria-hidden="true" />
          </span>
          Course library
        </Link>
      </nav>
      {children}
    </div>
  );
}
