import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Assistant" };

export default async function AssistantPage() {
  await auth.protect();

  return <h1 className="sr-only">Assistant</h1>;
}
