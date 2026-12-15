import { auth } from "@clerk/nextjs/server";
import { Suspense, type ReactNode } from "react";

import { TooltipProvider } from "@/components/ui/tooltip";

async function ProtectedLearning({ children }: { children: ReactNode }) {
  await auth.protect();
  return <TooltipProvider>{children}</TooltipProvider>;
}

export default function LearnLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense>
      <ProtectedLearning>{children}</ProtectedLearning>
    </Suspense>
  );
}
