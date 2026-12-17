import { ClerkProvider } from "@clerk/nextjs";
import { shadcn } from "@clerk/ui/themes";
import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

import { CoursePlayerProvider } from "@/components/learn/course-player";
import { ThemeProvider } from "@/components/theme-provider";
import { adminRedirectOrigins } from "@/lib/admin-routing";
import { signInPath } from "@/lib/navigation";

export const metadata: Metadata = {
  title: { default: "Dashboard | BBM", template: "%s | BBM" },
  description: "Explore engineering roles, sharpen your skills, and prepare for technical interviews.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <ClerkProvider appearance={{ theme: shadcn }} signInUrl={signInPath} allowedRedirectOrigins={adminRedirectOrigins}>
            <CoursePlayerProvider>{children}</CoursePlayerProvider>
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
