"use client";

import { useUser } from "@clerk/nextjs";

export function DashboardGreeting() {
  const { user } = useUser();
  const name = user?.firstName?.trim() || user?.fullName?.trim() || user?.username?.trim() || "there";

  return (
    <h1 id="dashboard-title" className="text-3xl font-semibold tracking-tight wrap-anywhere sm:text-5xl">
      Hi, {name} <span aria-hidden="true">👋🏽</span>
    </h1>
  );
}
