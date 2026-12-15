export const enrolledCourses = [
  {
    title: "Modern Web Development",
    category: "Frontend",
    description: "Build accessible web experiences with React and Next.js.",
    completedLessons: 6,
    totalLessons: 10,
  },
  {
    title: "Designing Reliable APIs",
    category: "Backend",
    description: "Model resources, handle failures, and evolve APIs without breaking clients.",
    completedLessons: 4,
    totalLessons: 8,
  },
  {
    title: "Database Fundamentals",
    category: "Data",
    description: "Use indexes, transactions, and query plans to build reliable applications.",
    completedLessons: 0,
    totalLessons: 6,
  },
];

export const catalogCourses = [
  {
    title: "TypeScript Essentials",
    category: "Foundations",
    description: "Model application data and catch common mistakes before runtime.",
    totalLessons: 9,
  },
  {
    title: "Testing Production Software",
    category: "Software quality",
    description: "Choose test boundaries, write useful integration tests, and make failures easier to diagnose.",
    totalLessons: 7,
  },
  {
    title: "Distributed Systems in Practice",
    category: "Systems engineering",
    description: "Work through timeouts, retries, duplicate events, and consistency trade-offs.",
    totalLessons: 8,
  },
];

export const jobPostings = [
  { id: "studio-north-junior-engineer", title: "Junior Software Engineer", company: "Studio North", location: "Remote", type: "Full-time" },
  { id: "fieldwork-labs-backend-engineer", title: "Backend Engineer", company: "Fieldwork Labs", location: "New York, NY", type: "Full-time" },
  { id: "common-thread-senior-platform-engineer", title: "Senior Platform Engineer", company: "Common Thread", location: "Remote", type: "Contract" },
];

export const interviewPrompts = [
  {
    title: "Merge overlapping intervals",
    category: "Coding",
    description: "Given an unsorted list of closed intervals, return a sorted list in which overlapping intervals have been merged.",
    checkpoints: [
      "Explain how you handle empty input, nested intervals, and shared endpoints.",
      "Walk through an example and state your time and space complexity.",
    ],
  },
  {
    title: "Design a rate limiter",
    category: "System design",
    description: "Design a service that limits requests per customer across multiple API servers and allows short traffic bursts.",
    checkpoints: [
      "Clarify the traffic volume, burst allowance, and where the limit is enforced.",
      "Explain how requests are counted across servers and what happens if the counter store is unavailable.",
    ],
  },
  {
    title: "Discuss an engineering trade-off",
    category: "Behavioral",
    description: "Describe a project where you chose between two reasonable technical approaches under a meaningful constraint.",
    checkpoints: [
      "Explain the constraint, the alternatives, and your role in the decision.",
      "Describe the outcome and what evidence would make you choose differently next time.",
    ],
  },
];
