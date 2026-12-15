"use client";

import { Scroll, Sheet } from "@silk-hq/components";
import { ChevronUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useContext, useRef, type ReactNode } from "react";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

export const LessonSheetContext = createContext<{
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  moveVideo: (offset: number) => void;
}>({
  collapsed: false,
  setCollapsed: () => {},
  moveVideo: () => {},
});

export function MobileLessonDrawer({ children, title, path }: { children: ReactNode; title: string; path?: string }) {
  const pathname = usePathname();
  const mobile = useIsMobile();
  const { collapsed, setCollapsed, moveVideo } = useContext(LessonSheetContext);
  const view = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  if (!mobile || (path && pathname !== path)) return null;

  const syncVideoOffset = () => {
    if (!sheet.current || !view.current) return;
    const sheetBottom = sheet.current.getBoundingClientRect().bottom;
    const viewBottom = view.current.getBoundingClientRect().bottom;
    moveVideo(Math.max(0, sheetBottom - viewBottom) / 2);
  };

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
          ref={view}
          contentPlacement="bottom"
          detents="3.5rem"
          swipeDismissal={false}
          inertOutside={false}
          onPresentAutoFocus={{ focus: false }}
          onClickOutside={{ dismiss: false }}
          onEscapeKeyDown={{ dismiss: false }}
          onTravel={syncVideoOffset}
          onTravelStatusChange={(status) => {
            if (status === "idleInside") requestAnimationFrame(syncVideoOffset);
          }}
          className="z-40 h-(--silk-100-lvh-dvh-pct)"
        >
          <Sheet.Content ref={sheet} data-slot="mobile-lesson-drawer" className="h-[max(3.5rem,calc(100dvh-56.25vw))] w-full bg-black">
            <Sheet.SpecialWrapper.Root className="h-full">
              <Sheet.SpecialWrapper.Content className="flex h-full min-h-0 flex-col overflow-clip rounded-t-2xl bg-popover text-popover-foreground">
                <Sheet.Title className="sr-only">Lesson details</Sheet.Title>
                <div className="relative shrink-0">
                  <Sheet.Handle
                    action={{ type: "step", direction: collapsed ? "up" : "down" }}
                    aria-label={collapsed ? "Expand lesson details" : "Collapse lesson details"}
                    className={cn("peer relative block w-full bg-transparent outline-none", collapsed ? "h-14" : "h-6")}
                  />
                  <span className="pointer-events-none absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-muted-foreground/35 peer-focus-visible:ring-2 peer-focus-visible:ring-ring" aria-hidden="true" />
                  {collapsed && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-between gap-2 pr-16 pl-4 pt-2" aria-hidden="true">
                      <span className="min-w-0 truncate text-sm font-medium">{title}</span>
                      <ChevronUp className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div inert={collapsed} className="flex min-h-0 flex-1">
                  <Scroll.Root className="flex min-h-0 flex-1">
                    <Scroll.View className="h-full w-full">
                      <Scroll.Content className="w-full px-4 pb-[max(3.5rem,calc(env(safe-area-inset-bottom)+3rem))]">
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
