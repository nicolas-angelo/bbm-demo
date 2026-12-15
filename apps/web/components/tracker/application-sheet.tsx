"use client";

import { usePathname, useRouter } from "next/navigation";

import { ApplicationForm } from "@/components/tracker/forms";
import { MobileAddApplicationSheet } from "@/components/tracker/mobile-add-application-sheet";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { navigation } from "@/lib/navigation";

export function AddApplicationSheet({ requestId }: { requestId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const dismiss = () => router.replace(navigation.tracker.href, { scroll: false });

  if (pathname !== navigation.tracker.href) return null;

  if (isMobile) {
    return <MobileAddApplicationSheet requestId={requestId} onDismiss={dismiss} />;
  }

  return (
    <Sheet open onOpenChange={(open) => { if (!open) dismiss(); }}>
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        <SheetHeader className="border-b pr-12">
          <SheetTitle>Add application</SheetTitle>
          <SheetDescription>Track a role you found outside BBM.</SheetDescription>
        </SheetHeader>
        <ApplicationForm requestId={requestId} onCancel={dismiss} />
      </SheetContent>
    </Sheet>
  );
}
