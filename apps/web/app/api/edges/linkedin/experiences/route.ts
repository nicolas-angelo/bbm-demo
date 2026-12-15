import { handleEdgesLinkedIn } from "@/lib/edges-linkedin";

export function POST(request: Request) {
  return handleEdgesLinkedIn(request, "experiences");
}
