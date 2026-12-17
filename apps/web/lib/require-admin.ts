import "server-only";

import { auth, clerkClient } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import { cache } from "react";

export const hasAdminAccess = cache(async function () {
  const { userId } = await auth();
  const organizationId = process.env.BBM_ADMIN_ORGANIZATION_ID;
  if (!userId || !organizationId) return false;

  const clerk = await clerkClient();
  const memberships = await clerk.organizations.getOrganizationMembershipList({ organizationId, userId: [userId], limit: 1 });
  return memberships.data.some(membership => membership.role === "org:admin");
});

export const requireAdmin = cache(async function () {
  await auth.protect();
  if (!(await hasAdminAccess())) notFound();
});
