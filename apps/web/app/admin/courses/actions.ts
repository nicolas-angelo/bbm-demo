"use server";

import { courseTaxonomy, learningDetails, learningSlug, newCourse } from "@repo/shared/learn";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { courseAdminLinks } from "@/lib/admin-courses";
import { BackendError, backendRequest } from "@/lib/backend";
import { navigation } from "@/lib/navigation";
import { requireAdmin } from "@/lib/require-admin";

export async function createAdminCourse(form: FormData): Promise<{ error?: string }> {
  await requireAdmin();

  const input = newCourse.safeParse({
    title: form.get("title"),
    description: form.get("description"),
    categories: form.getAll("categories"),
    trackIds: form.getAll("trackIds"),
  });
  if (!input.success) return { error: "Check the course title, description, and category." };

  try {
    await backendRequest("/courses", { method: "POST", body: input.data }, "the course library");
  } catch (error) {
    if (error instanceof BackendError) return { error: error.message };
    throw error;
  }

  revalidatePath("/admin/courses");
  revalidatePath(navigation.catalog.href);
  return {};
}

function revalidateCourse(slug: string) {
  revalidatePath("/admin/courses");
  revalidatePath(`/admin/courses/${slug}`);
  revalidatePath(navigation.catalog.href);
  revalidatePath(`/learn/${slug}`, "layout");
  revalidatePath("/");
}

async function updateCourse(slug: string, resource: "taxonomy" | "publication" | "details" | `modules/${string}/details`, body: object) {
  if (!learningSlug.safeParse(slug).success) return { error: "Course not found." };
  try {
    await backendRequest(`/admin/courses/${slug}/${resource}`, { method: "PUT", body }, "course management");
  } catch (error) {
    if (error instanceof BackendError) return { error: error.message };
    throw error;
  }
  revalidateCourse(slug);
  return {};
}

type EditState = { error?: string };

export async function saveLearningDetails(slug: string, lessonSlug: string | null, _: EditState, form: FormData): Promise<EditState> {
  await requireAdmin();
  if (lessonSlug !== null && !learningSlug.safeParse(lessonSlug).success) return { error: "Module not found." };
  const details = learningDetails.safeParse({ title: form.get("title"), description: form.get("description") });
  if (!details.success) return { error: "Check the title and description." };
  const resource = lessonSlug ? `modules/${lessonSlug}/details` as const : "details";
  const result = await updateCourse(slug, resource, details.data);
  if (result.error) return result;
  const { coursesHref } = await courseAdminLinks();
  redirect(`${coursesHref}/${slug}`);
}

type TaxonomyState = { error?: string; saved?: boolean };

export async function saveAdminCourseTaxonomy(slug: string, _: TaxonomyState, form: FormData): Promise<TaxonomyState> {
  await requireAdmin();
  const input = courseTaxonomy.safeParse({ categories: form.getAll("categories"), trackIds: form.getAll("trackIds") });
  if (!input.success) return { error: "Choose valid categories and tracks." };
  const result = await updateCourse(slug, "taxonomy", input.data);
  return { ...result, saved: !result.error };
}

export async function publishAdminCourse(slug: string, published: boolean) {
  await requireAdmin();
  return updateCourse(slug, "publication", { published });
}
