import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function CoursesPage() {
  await auth.protect();

  redirect("/courses/my-courses");
}
