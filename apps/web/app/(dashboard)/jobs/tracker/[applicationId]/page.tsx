import type { Metadata } from "next";

import { ApplicationDetailRoute, type ApplicationDetailParams } from "@/components/tracker/application-detail-route";

export const metadata: Metadata = { title: "Application Details" };

export default function ApplicationDetailPage({ params }: ApplicationDetailParams) {
  return <ApplicationDetailRoute params={params} />;
}
