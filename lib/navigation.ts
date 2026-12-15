export const navigation = {
  dashboard: { href: "/", label: "Dashboard" },
  courses: { href: "/courses", label: "Courses" },
  myCourses: { href: "/courses/my-courses", label: "My Courses" },
  catalog: { href: "/courses/catalog", label: "Browse Courses" },
  jobs: { href: "/jobs", label: "Job Postings" },
  interviews: { href: "/interviews", label: "Interview Prep" },
  assistant: { href: "/assistant", label: "Assistant" },
};

export const courseLinks = [navigation.myCourses, navigation.catalog];
export const signInPath = "/auth/sign-in";
