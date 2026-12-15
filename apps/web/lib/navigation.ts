export const navigation = {
  dashboard: { href: "/", label: "Dashboard" },
  courses: { href: "/courses", label: "Courses" },
  myCourses: { href: "/courses/my-courses", label: "My Courses" },
  catalog: { href: "/courses/catalog", label: "Browse Courses" },
  jobs: { href: "/jobs", label: "Job Postings" },
  tracker: { href: "/jobs/tracker", label: "Application Tracker" },
  interviews: { href: "/interviews", label: "Interview Prep" },
  assistant: { href: "/assistant", label: "Assistant" },
};

export const courseLinks = [navigation.myCourses, navigation.catalog];
export const jobLinks = [navigation.jobs, navigation.tracker];
export const signInPath = "/auth/sign-in";

export function applicationDetailPath(id: string) {
  return `${navigation.tracker.href}/${encodeURIComponent(id)}`;
}
