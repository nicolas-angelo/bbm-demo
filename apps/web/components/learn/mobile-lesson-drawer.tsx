"use client";

import { Scroll, Sheet } from "@silk-hq/components";
import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

export function MobileLessonDrawer({ children }: { children: ReactNode }) {
  const router = useRouter();
  const mobile = useIsMobile();
  const traveledInside = useRef(false);

  if (!mobile) return null;

  return (
    <Sheet.Root className="contents" license="non-commercial" defaultPresented>
      <Sheet.Portal>
        <Sheet.View
          contentPlacement="bottom"
          inertOutside={false}
          onClickOutside={{ dismiss: false }}
          className="z-40 h-(--silk-100-lvh-dvh-pct)"
          onTravelStatusChange={(status) => {
            if (status === "idleInside") traveledInside.current = true;
            if (status === "idleOutside" && traveledInside.current) {
              traveledInside.current = false;
              router.back();
            }
          }}
        >
          <Sheet.Content data-slot="mobile-lesson-drawer" className="h-[clamp(min(16rem,calc(100dvh-3.5rem)),calc(100dvh-3.5rem-56.25vw),calc(100dvh-3.5rem))] w-full">
            <Sheet.SpecialWrapper.Root className="h-full">
              <Sheet.SpecialWrapper.Content className="flex h-full min-h-0 flex-col overflow-clip rounded-t-2xl border border-b-0 bg-popover text-popover-foreground shadow-lg">
                <Sheet.Title className="sr-only">Lesson details</Sheet.Title>
                <Sheet.Handle
                  action="dismiss"
                  aria-label="Hide lesson details"
                  className={buttonVariants({ variant: "ghost", className: "h-10 w-full shrink-0" })}
                >
                  <ChevronDown aria-hidden="true" />
                </Sheet.Handle>
                <Scroll.Root className="flex min-h-0 flex-1">
                  <Scroll.View className="h-full w-full">
                    <Scroll.Content className="w-full px-4 pt-1 pb-[max(1rem,env(safe-area-inset-bottom))]">
                      {children}
                    </Scroll.Content>
                  </Scroll.View>
                </Scroll.Root>
              </Sheet.SpecialWrapper.Content>
            </Sheet.SpecialWrapper.Root>
          </Sheet.Content>
        </Sheet.View>
      </Sheet.Portal>
    </Sheet.Root>
  );
}
