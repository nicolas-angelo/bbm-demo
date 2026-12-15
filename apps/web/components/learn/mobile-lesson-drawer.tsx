"use client";

import { Scroll, Sheet } from "@silk-hq/components";
import { ChevronDown, ChevronUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

export const LessonSheetContext = createContext<{
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}>({
  collapsed: false,
  setCollapsed: () => {},
});

export function MobileLessonDrawer({ children, title, path }: { children: ReactNode; title: string; path?: string }) {
  const pathname = usePathname();
  const mobile = useIsMobile();
  const { collapsed, setCollapsed } = useContext(LessonSheetContext);

  if (!mobile || (path && pathname !== path)) return null;

  return (
    <Sheet.Root
      className="contents"
      license="non-commercial"
      defaultPresented
      defaultActiveDetent={collapsed ? 1 : 2}
      onActiveDetentChange={(detent) => setCollapsed(detent === 1)}
    >
      <Sheet.Portal>
        <Sheet.View
          contentPlacement="bottom"
          detents="3.5rem"
          swipeDismissal={false}
          inertOutside={false}
          onClickOutside={{ dismiss: false }}
          onEscapeKeyDown={{ dismiss: false }}
          className="z-40 h-(--silk-100-lvh-dvh-pct)"
        >
          <Sheet.Content data-slot="mobile-lesson-drawer" className="h-[max(3.5rem,calc(100dvh-3.5rem-56.25vw))] w-full">
            <Sheet.SpecialWrapper.Root className="h-full">
              <Sheet.SpecialWrapper.Content className="flex h-full min-h-0 flex-col overflow-clip rounded-t-2xl border border-b-0 bg-popover text-popover-foreground shadow-lg">
                <Sheet.Title className="sr-only">Lesson details</Sheet.Title>
                <Sheet.Handle
                  action={{ type: "step", direction: collapsed ? "up" : "down" }}
                  aria-label={collapsed ? "Expand lesson details" : "Collapse lesson details"}
                  className={buttonVariants({ variant: "ghost", className: "h-14 w-full shrink-0 justify-between rounded-none px-4" })}
                >
                  <span className="absolute top-1.5 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-muted-foreground/35" aria-hidden="true" />
                  <span className="min-w-0 truncate">{collapsed ? title : "Lesson details"}</span>
                  {collapsed ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
                </Sheet.Handle>
                <div inert={collapsed} className="flex min-h-0 flex-1">
                  <Scroll.Root className="flex min-h-0 flex-1">
                    <Scroll.View className="h-full w-full">
                      <Scroll.Content className="w-full px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
                        {children}
                      </Scroll.Content>
                    </Scroll.View>
                  </Scroll.Root>
                </div>
              </Sheet.SpecialWrapper.Content>
            </Sheet.SpecialWrapper.Root>
          </Sheet.Content>
        </Sheet.View>
      </Sheet.Portal>
    </Sheet.Root>
  );
}
