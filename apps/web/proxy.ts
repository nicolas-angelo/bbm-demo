import { clerkMiddleware } from "@clerk/nextjs/server";

import { signInPath } from "@/lib/navigation";

export default clerkMiddleware({ signInUrl: signInPath });

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
