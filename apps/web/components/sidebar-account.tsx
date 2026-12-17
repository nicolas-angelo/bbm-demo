"use client";

import { SignOutButton, useClerk, useUser } from "@clerk/nextjs";
import { IconShield } from "@tabler/icons-react";
import { ChevronsUpDown, LogOut, SlidersHorizontal, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { signInPath } from "@/lib/navigation";
import { personalizationHref } from "@/lib/onboarding";

export function SidebarAccount({ showAdminLink = false }: { showAdminLink?: boolean }) {
  const { user } = useUser();
  const { openUserProfile } = useClerk();
  const { isMobile, setOpenMobile } = useSidebar();
  const pathname = usePathname();
  const query = useSearchParams().toString();

  if (!user) return null;

  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress;
  const name = user.fullName || email || "Account";

  return (
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger render={<SidebarMenuButton size="lg" tooltip="Account" aria-label="Account menu" />}>
              <Avatar aria-hidden="true">
                <AvatarImage src={user.imageUrl} alt="" />
                <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
              </Avatar>
              <span className="truncate font-medium group-data-[collapsible=icon]:sr-only">{name}</span>
              <ChevronsUpDown className="ml-auto group-data-[collapsible=icon]:hidden" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side={isMobile ? "top" : "right"} align="end" sideOffset={8} className="min-w-56 max-w-[calc(100vw-2rem)]">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex flex-col gap-0.5">
                  <span className="break-all font-medium text-foreground">{name}</span>
                  {email && email !== name && <span className="break-all">{email}</span>}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => openUserProfile()}>
                  <UserRound aria-hidden="true" />
                  Manage account
                </DropdownMenuItem>
                <DropdownMenuItem render={
                  <Link
                    href={personalizationHref(query ? `${pathname}?${query}` : pathname)}
                    onNavigate={() => setOpenMobile(false)}
                  />
                }>
                  <SlidersHorizontal aria-hidden="true" />
                  Personalization
                </DropdownMenuItem>
                {showAdminLink && (
                  <DropdownMenuItem render={<a href="/admin" />}>
                    <IconShield aria-hidden="true" />
                    Admin
                  </DropdownMenuItem>
                )}
                <SignOutButton redirectUrl={signInPath}>
                  <DropdownMenuItem>
                    <LogOut aria-hidden="true" />
                    Sign out
                  </DropdownMenuItem>
                </SignOutButton>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}
