import { ApplicationDetailRoute, type ApplicationDetailParams } from "@/components/tracker/application-detail-route";

export default function InterceptedApplication({ params }: ApplicationDetailParams) {
  return <ApplicationDetailRoute params={params} inSheet />;
}
