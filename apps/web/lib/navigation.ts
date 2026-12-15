export const navigation = {
  dashboard: { href: "/", label: "Dashboard" },
  courses: { href: "/courses", label: "Courses" },
  learn: { href: "/learn", label: "Course Library" },
  myCourses: { href: "/courses/my-courses", label: "My Courses" },
  catalog: { href: "/courses/catalog", label: "Browse Courses" },
  jobs: { href: "/jobs", label: "Job Postings" },
  tracker: { href: "/jobs/tracker", label: "Application Tracker" },
  interviews: { href: "/interviews", label: "Interview Prep" },
  assistant: { href: "/assistant", label: "Assistant" },
  resumeBuilder: { href: "/tools/resume-builder", label: "Resume Builder" },
};

export const toolsLabel = "Tools";
export const courseLinks = [navigation.learn, navigation.myCourses, navigation.catalog];
export const jobLinks = [navigation.jobs, navigation.tracker];
export const toolLinks = [navigation.resumeBuilder];
export const signInPath = "/auth/sign-in";

export function applicationDetailPath(id: string) {
  return `${navigation.tracker.href}/${encodeURIComponent(id)}`;
}
