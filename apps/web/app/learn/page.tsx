import { redirect } from "next/navigation";

import { navigation } from "@/lib/navigation";

export default function LearnPage() {
  redirect(navigation.catalog.href);
}
