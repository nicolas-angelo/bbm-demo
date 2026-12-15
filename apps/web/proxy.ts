import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

import { signInPath } from "@/lib/navigation";
import { workspacePathHeader } from "@/lib/onboarding";

export default clerkMiddleware((_auth, request) => {
  const headers = new Headers(request.headers);
  headers.set(workspacePathHeader, request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}, { signInUrl: signInPath });

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
