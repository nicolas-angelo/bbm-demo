"use client";

import { Scroll, Sheet } from "@silk-hq/components";
import { X } from "lucide-react";
import { useState } from "react";

import { ApplicationForm } from "@/components/tracker/forms";
import { buttonVariants } from "@/components/ui/button";

export function MobileAddApplicationSheet({ requestId, onDismiss }: { requestId: string; onDismiss: () => void }) {
  const [presented, setPresented] = useState(true);

  return (
    <Sheet.Root className="contents" license="non-commercial" presented={presented} onPresentedChange={setPresented}>
      <Sheet.Portal>
        <Sheet.View
          contentPlacement="bottom"
          className="z-[60] h-(--silk-100-lvh-dvh-pct)"
          onTravelStatusChange={(status) => { if (status === "idleOutside" && !presented) onDismiss(); }}
        >
          <Sheet.Backdrop className="bg-black" travelAnimation={{ opacity: [0, 0.38] }} />
          <Sheet.Content data-slot="mobile-application-sheet" className="box-border h-[88svh] w-full">
            <div className="flex h-full min-h-0 flex-col overflow-clip rounded-t-2xl border border-b-0 bg-popover text-sm text-popover-foreground shadow-lg">
              <header className="relative shrink-0 border-b px-4 pt-6 pb-4">
                <div aria-hidden="true" className="absolute top-2 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-muted-foreground/35" />
                <Sheet.Title className="pr-10 font-heading text-base font-medium text-foreground">Add application</Sheet.Title>
                <Sheet.Description className="pr-10 text-sm text-muted-foreground">Track a role you found outside BBM.</Sheet.Description>
                <Sheet.Trigger action="dismiss" aria-label="Close" className={buttonVariants({ variant: "ghost", size: "icon", className: "absolute top-5 right-3" })}>
                  <X aria-hidden="true" />
                </Sheet.Trigger>
              </header>
              <Scroll.Root className="flex min-h-0 flex-1">
                <Scroll.View className="h-full min-h-0 w-full">
                  <Scroll.Content className="w-full px-4 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                    <ApplicationForm requestId={requestId} />
                  </Scroll.Content>
                </Scroll.View>
              </Scroll.Root>
            </div>
          </Sheet.Content>
        </Sheet.View>
      </Sheet.Portal>
    </Sheet.Root>
  );
}
