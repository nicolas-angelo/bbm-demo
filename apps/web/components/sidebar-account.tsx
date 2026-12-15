"use client";

import { SignOutButton, useClerk, useUser } from "@clerk/nextjs";
import { ChevronsUpDown, LogOut, UserRound } from "lucide-react";
import type { ReactElement } from "react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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

export function SidebarAccount() {
  const { isMobile } = useSidebar();

  return (
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <AccountMenu
            trigger={<SidebarMenuButton size="lg" tooltip="Account" aria-label="Account menu" />}
            side={isMobile ? "top" : "right"}
            showName
          />
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
}

export function HeaderAccount() {
  return <AccountMenu trigger={<Button variant="ghost" size="icon-lg" aria-label="Account menu" />} side="bottom" />;
}

function AccountMenu({ trigger, side, showName }: { trigger: ReactElement; side: "top" | "right" | "bottom"; showName?: boolean }) {
  const { user } = useUser();
  const { openUserProfile } = useClerk();

  if (!user) return null;

  const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress;
  const name = user.fullName || email || "Account";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={trigger}>
        <Avatar aria-hidden="true">
          <AvatarImage src={user.imageUrl} alt="" />
          <AvatarFallback>{name.slice(0, 1).toUpperCase()}</AvatarFallback>
        </Avatar>
        {showName && (
          <>
            <span className="truncate font-medium group-data-[collapsible=icon]:sr-only">{name}</span>
            <ChevronsUpDown className="ml-auto group-data-[collapsible=icon]:hidden" aria-hidden="true" />
          </>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align="end" sideOffset={8} className="min-w-56 max-w-[calc(100vw-2rem)]">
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
          <SignOutButton redirectUrl={signInPath}>
            <DropdownMenuItem>
              <LogOut aria-hidden="true" />
              Sign out
            </DropdownMenuItem>
          </SignOutButton>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
