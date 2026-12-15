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
