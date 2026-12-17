import type { Sample } from "./tracks";

export const samples: Sample[] = [
  {
    kind: "jobs", tracks: [], goals: ["job"], tags: ["javascript", "typescript"], categories: ["Software engineering"],
    experience: "junior",
    item: { id: "studio-north-junior-engineer", title: "Junior Software Engineer", company: "Studio North", location: "Remote", type: "Full-time" },
  },
  {
    kind: "jobs", tracks: ["backend", "fullstack"], goals: ["job", "switch"], tags: ["go", "postgresql"], categories: ["Backend"],
    experience: "mid",
    item: { id: "fieldwork-labs-backend-engineer", title: "Backend Engineer", company: "Fieldwork Labs", location: "New York, NY", type: "Full-time" },
  },
  {
    kind: "jobs", tracks: ["platform", "backend"], goals: ["job"], tags: ["go", "kubernetes"], categories: ["Infrastructure"],
    experience: "senior",
    item: { id: "common-thread-senior-platform-engineer", title: "Senior Platform Engineer", company: "Common Thread", location: "Remote", type: "Contract" },
  },
  {
    kind: "jobs", tracks: ["ai"], goals: ["job", "craft", "ai"], tags: ["typescript", "react", "nextjs", "accessibility"], categories: ["Frontend", "AI interfaces"],
    experience: "mid",
    item: { id: "daybreak-frontend-ai", title: "Frontend Engineer, AI Workflows", company: "Daybreak Software", location: "Remote", type: "Full-time" },
  },
  {
    kind: "jobs", tracks: ["fullstack", "product", "founding"], goals: ["job", "switch"], tags: ["typescript", "react", "postgresql", "nextjs"], categories: ["Product engineering"],
    experience: "senior",
    item: { id: "folio-full-stack", title: "Senior Full-Stack Engineer", company: "Folio Works", location: "Boston, MA", type: "Full-time" },
  },
  {
    kind: "jobs", tracks: ["ai"], goals: ["job", "switch", "ai"], tags: ["python", "java", "postgresql", "evals"], categories: ["Backend", "Applied AI"],
    experience: "mid",
    item: { id: "stillwater-applied-ai", title: "Backend Engineer, Applied AI", company: "Stillwater Systems", location: "Chicago, IL", type: "Full-time" },
  },
  {
    kind: "jobs", tracks: ["platform", "security"], goals: ["job", "craft"], tags: ["rust", "kubernetes", "observability"], categories: ["Infrastructure"],
    experience: "staff",
    item: { id: "portage-platform", title: "Staff Infrastructure Engineer", company: "Portage Cloud", location: "Remote", type: "Full-time" },
  },
  {
    kind: "jobs", tracks: ["devrel", "fde"], goals: ["job", "switch", "craft"], tags: ["javascript", "python", "documentation"], categories: ["Developer relations"],
    experience: "mid",
    item: { id: "waypoint-developer-advocate", title: "Developer Advocate, SDKs", company: "Waypoint Tools", location: "Remote", type: "Full-time" },
  },
  {
    kind: "jobs", tracks: ["founding", "product", "fullstack"], goals: ["job", "switch"], tags: ["typescript", "react", "nextjs", "python"], categories: ["Early-stage engineering"],
    experience: "senior",
    item: { id: "parcel-founding-engineer", title: "Founding Product Engineer", company: "Parcel Desk", location: "San Francisco, CA", type: "Full-time" },
  },
  {
    kind: "jobs", tracks: ["exploring", "frontend", "fullstack"], goals: ["job", "switch"], tags: ["javascript", "react", "python"], categories: ["Software engineering"],
    experience: "beginner",
    item: { id: "open-stacks-apprentice", title: "Software Engineering Apprentice", company: "Open Stacks Studio", location: "Remote", type: "Apprenticeship" },
  },

  {
    kind: "interviews", tracks: [], goals: ["interviews", "craft"], tags: ["javascript", "python"], categories: ["Coding"],
    experience: "junior",
    item: {
      id: "merge-overlapping-intervals",
      title: "Merge overlapping intervals",
      category: "Coding",
      difficulty: "Medium",
      description: "Given an unsorted list of closed intervals, return a sorted list in which overlapping intervals have been merged.",
      checkpoints: [
        "Explain how you handle empty input, nested intervals, and shared endpoints.",
        "Walk through an example and state your time and space complexity.",
      ],
    },
  },
  {
    kind: "interviews", tracks: ["backend", "platform"], goals: ["interviews", "craft"], tags: ["go", "java", "redis"], categories: ["System design"],
    experience: "senior",
    item: {
      id: "design-a-rate-limiter",
      title: "Design a rate limiter",
      category: "System design",
      difficulty: "Hard",
      description: "Design a service that limits requests per customer across multiple API servers and allows short traffic bursts.",
      checkpoints: [
        "Clarify the traffic volume, burst allowance, and where the limit is enforced.",
        "Explain how requests are counted across servers and what happens if the counter store is unavailable.",
      ],
    },
  },
  {
    kind: "interviews", tracks: [], goals: ["interviews", "job"], tags: [], categories: ["Behavioral"],
    item: {
      id: "discuss-an-engineering-trade-off",
      title: "Discuss an engineering trade-off",
      category: "Behavioral",
      difficulty: "Easy",
      description: "Describe a project where you chose between two reasonable technical approaches under a meaningful constraint.",
      checkpoints: [
        "Explain the constraint, the alternatives, and your role in the decision.",
        "Describe the outcome and what evidence would make you choose differently next time.",
      ],
    },
  },
  {
    kind: "interviews", tracks: ["ai"], goals: ["interviews", "craft", "ai"], tags: ["typescript", "react", "accessibility"], categories: ["Frontend", "AI interfaces"],
    experience: "mid", proficiency: "occasional",
    item: {
      id: "design-streaming-reply-ui",
      title: "Design a streaming reply interface",
      category: "Frontend",
      difficulty: "Medium",
      description: "Design a chat composer and reply view that can stream a response, stop generation, and recover after a connection drops.",
      checkpoints: [
        "Show which states belong to the request and which belong to the user interface.",
        "Explain how keyboard and screen reader users learn that a reply is ready without hearing every token.",
        "Describe what retrying does to the partial reply and how you prevent accidental duplicates.",
      ],
    },
  },
  {
    kind: "interviews", tracks: ["ai", "fde"], goals: ["interviews", "switch", "ai"], tags: ["python", "postgresql", "evals"], categories: ["Applied AI"],
    experience: "mid", proficiency: "occasional",
    item: {
      id: "verify-an-ai-assisted-fix",
      title: "Verify an AI-assisted code change",
      category: "Applied AI",
      difficulty: "Medium",
      description: "An assistant proposes a fix for an import job that occasionally writes duplicate rows. Walk through how you would evaluate and improve the patch.",
      checkpoints: [
        "State the expected behavior when two workers handle the same record.",
        "Identify the evidence you would inspect and design a regression test for the failure.",
        "Explain one change you would keep or reject and the evidence behind your decision.",
      ],
    },
  },
  {
    kind: "interviews", tracks: ["platform", "backend"], goals: ["interviews", "craft"], tags: ["kubernetes", "go", "observability"], categories: ["Infrastructure"],
    experience: "senior",
    item: {
      id: "investigate-tail-latency",
      title: "Investigate a rise in tail latency",
      category: "Infrastructure",
      difficulty: "Hard",
      description: "The median API response time is stable after a deploy, but the 99th percentile doubled in one region. Walk through your first 20 minutes.",
      checkpoints: [
        "Identify which users and endpoints are affected and what you would compare to the previous release.",
        "Explain how traces, saturation metrics, and rollout history would change the order of your next checks.",
        "Give a rollback threshold and describe how you would verify recovery.",
      ],
    },
  },
  {
    kind: "interviews", tracks: ["devrel", "fde"], goals: ["interviews", "craft"], tags: ["javascript", "documentation", "integrations"], categories: ["Developer relations"],
    experience: "mid",
    item: {
      id: "repair-sdk-quickstart",
      title: "Repair an SDK quickstart",
      category: "Developer relations",
      difficulty: "Medium",
      description: "Most developers who reach your quickstart install the SDK, but few complete their first successful API call. Explain how you would diagnose and improve the path.",
      checkpoints: [
        "Reproduce the quickstart in a clean project and record steps that assume prior knowledge.",
        "Choose one change you can test with a new developer and a way to assess where people still get stuck.",
      ],
    },
  },
  {
    kind: "interviews", tracks: ["founding", "product", "fullstack", "exploring"], goals: ["interviews", "switch", "craft"], tags: ["typescript", "postgresql"], categories: ["Product engineering"],
    experience: "mid",
    item: {
      id: "scope-first-onboarding-release",
      title: "Scope the first onboarding release",
      category: "Product engineering",
      difficulty: "Medium",
      description: "Your team has one week to help new customers reach a first useful outcome. The current onboarding flow has six steps and a large drop-off after account creation.",
      checkpoints: [
        "Define the first useful outcome and decide how to observe it.",
        "Describe the smallest change that reaches that outcome and what you would do manually for the first five customers.",
        "Explain how the next release would depend on what you observe.",
      ],
    },
  },

  {
    kind: "articles", tracks: [], goals: ["switch", "job"], tags: [], categories: ["Career development"],
    item: {
      id: "portfolio-project-evidence",
      title: "Turn a side project into interview evidence",
      category: "Career development",
      coverImage: "/articles/covers/portfolio-project-evidence.webp",
      minutes: 3,
      body: `Pick one moment when your project forced you to make a choice. A weekend scheduling tool might have started with an email for every change. When a volunteer edited four shifts at once, that behavior became distracting. You combined changes into a digest to keep notifications useful.

Write down the constraint, the alternatives, and the observation that changed your mind. Show the reader where the choice lives in the code. A small test that proves four updates now produce one digest is easier to discuss than a full tour of the repository.

End with one thing you would revisit if the project grew. For the scheduler, you might keep the digest interval fixed until volunteers ask for more control. That gives an interviewer a concrete way to ask how you decide when a feature is worth its complexity.`,
    },
  },
  {
    kind: "articles", tracks: [], goals: ["interviews", "job"], tags: [], categories: ["Interview practice"],
    item: {
      id: "practice-an-interview-explanation",
      title: "Practice explaining a technical decision",
      category: "Interview practice",
      coverImage: "/articles/covers/practice-an-interview-explanation.webp",
      minutes: 3,
      body: `Write down a decision you made on a project. Give yourself two minutes to explain the situation, two approaches you considered, the approach you chose, and what you learned afterward. Record the first attempt so you can hear which details need more context.

Replace broad claims with things an interviewer can ask about. If you say an endpoint became faster, explain how you measured it and which requests improved. If you say a rollout was safer, name the failure you planned for and what would have triggered a rollback.

Repeat the same story with one change in the scenario, such as half the time or twice the data. That extra pass helps you distinguish decisions driven by a particular constraint from principles you would carry to your next project.`,
    },
  },
  {
    kind: "articles", tracks: [], goals: ["craft"], tags: [], categories: ["Engineering practice"],
    item: {
      id: "make-pull-requests-reviewable",
      title: "Make a pull request easier to review",
      category: "Engineering practice",
      coverImage: "/articles/covers/make-pull-requests-reviewable.webp",
      minutes: 3,
      body: `Put the expected behavior in the first paragraph. For a checkout change, describe what the customer sees when they submit twice or return after a timeout. The reviewer can then use the diff to see whether the proposed behavior holds.

Call out the two or three places where the behavior is decided. An API route may validate input while a database constraint handles requests arriving at the same time. Mention both when the new contract depends on both.

Include the check you ran and the scenario it covers. A screenshot helps for a layout change, and a retry test helps for request handling. If a remaining question requires a staging check, say what could change your decision so the reviewer knows what to look for.`,
    },
  },
  {
    kind: "articles", tracks: ["ai", "fde"], goals: ["ai", "craft"], tags: [], categories: ["Applied AI"],
    proficiency: "new",
    item: {
      id: "review-ai-output",
      title: "Review an AI-generated patch",
      category: "Applied AI",
      coverImage: "/articles/covers/review-ai-output.webp",
      minutes: 3,
      body: `Before reading a proposed patch, write down the behavior you expect in normal use and in one failure case. For a save action, valid input should be persisted once and a failed request should leave the form available for retry.

Then trace the changed behavior from the entry point through to storage. Look for assumptions about the current schema, how errors are surfaced, and which callers rely on the existing behavior. Ask the tool to explain uncertain lines, then compare the explanation with the actual code.

Finish by checking the example that motivated the change and one case the proposal missed. Keep a short explanation of the accepted diff in the pull request so the next reviewer can reproduce your reasoning.`,
    },
  },
  {
    kind: "articles", tracks: [], goals: ["job", "switch"], tags: [], categories: ["Career development"],
    item: {
      id: "compare-engineering-roles",
      title: "Compare engineering roles by the work they involve",
      category: "Career development",
      coverImage: "/articles/covers/compare-engineering-roles.webp",
      minutes: 3,
      body: `Read a few job descriptions and highlight verbs instead of titles. A role that asks you to debug client integrations and present prototypes has a different weekly rhythm from a role that asks you to tune queries and own database migrations, even if both have the same title.

Pick a task that appears in two postings and try a version you can complete in an afternoon. For client integrations, you might write an example that handles common setup errors. For data infrastructure, you might document what happens when a migration fails halfway through.

Use the result to draft two questions for a hiring conversation. Ask when someone last did the work and how they knew it went well. Specific stories give you a better basis for comparison than a list of technologies.`,
    },
  },
  {
    kind: "articles", tracks: ["ai"], goals: ["craft", "ai"], tags: ["react", "typescript", "nextjs", "accessibility"], categories: ["AI interfaces", "Frontend"],
    proficiency: "regular",
    item: {
      id: "design-streaming-ai-interfaces",
      title: "Give streaming AI interfaces clear states",
      category: "AI interfaces",
      coverImage: "/articles/covers/design-streaming-ai-interfaces.webp",
      minutes: 4,
      body: `Start with the moments a person can act. They can submit, stop a response, copy a finished answer, and retry a failure. Record whether the output is partial or final separately from the state of the connection. A disconnect can leave useful text on the screen even when the request has failed.

Keep the transcript stable while the reply arrives. Only follow new text when the reader is already near the bottom. Give screen reader users a status update when generation starts and ends, and let them navigate the transcript at their own pace.

Try the flow with a slow first token and a disconnect halfway through. Check that the stop control remains reachable, a failed reply explains what can be recovered, and retrying uses the original request. Give the partial reply a state that persists when someone returns to it later.`,
    },
  },
  {
    kind: "articles", tracks: ["ai", "fde"], goals: ["switch", "ai", "craft"], tags: ["python", "go", "java", "postgresql", "evals"], categories: ["Backend", "Applied AI"],
    experience: "mid", proficiency: "new",
    item: {
      id: "backend-to-applied-ai",
      title: "Build your first AI feature as a backend engineer",
      category: "Applied AI",
      coverImage: "/articles/covers/backend-to-applied-ai.webp",
      minutes: 5,
      body: `Choose a feature with a narrow input and a result someone can check, such as suggesting a label for a support ticket. Write down a handful of representative inputs and what a useful result looks like. Include an ambiguous example and a case where the service should ask for a human decision.

Keep the model call behind an interface where you already handle timeouts, retries, and logging. Validate the result before writing it to storage. Track latency and the rate of unusable results, and keep the existing manual workflow available so a slow or uncertain result can pass safely to a person.

Run the examples before you change the prompt or model. Record where the change helps and which failures it introduces. You can bring the same discipline you already use for a new database query or an unreliable downstream API to this part of the system.`,
    },
  },
  {
    kind: "articles", tracks: ["ai", "exploring", "backend", "frontend"], goals: ["interviews", "ai", "job"], tags: ["python", "typescript", "evals"], categories: ["Interview practice"],
    proficiency: "occasional",
    item: {
      id: "ai-enabled-interview-handbook",
      title: "Show your reasoning in an AI-enabled interview",
      category: "Interview practice",
      coverImage: "/articles/covers/ai-enabled-interview-handbook.webp",
      minutes: 4,
      body: `Ask which tools are allowed and what the interviewer wants to observe. Before using an assistant, state the task as you understand it and outline how you will verify the result. For a search feature, define how it should handle casing, duplicate results, and an empty query.

Use a small request you can review while you work. If the assistant suggests changing the data model during a query fix, check whether the original problem needs that change and explain your decision. A short walkthrough of one important line gives the interviewer evidence about how you work with suggestions.

Reserve a few minutes to run the relevant cases and explain any remaining uncertainty. If a check fails, describe what it tells you and use it to pick your next action. The interviewer should be able to follow both your use of the tool and how you evaluate its output.`,
    },
  },
  {
    kind: "articles", tracks: ["devrel", "fde", "exploring"], goals: ["craft", "switch"], tags: ["javascript", "python", "documentation"], categories: ["Developer relations"],
    item: {
      id: "observe-a-quickstart-first-run",
      title: "Watch a developer follow your quickstart",
      category: "Developer relations",
      coverImage: "/articles/covers/observe-a-quickstart-first-run.webp",
      minutes: 4,
      body: `Ask a developer unfamiliar with the SDK to follow the quickstart in a fresh project. Choose one outcome, such as sending a request and seeing the response. Watch where they pause, consult search, or try something the guide has yet to mention.

Capture the step and the question they ask. If the first request fails because an environment variable was set in a different terminal, include a setup check beside the command that needs it. If the response prints nothing, show the expected output directly below the example.

Repeat with another developer who starts from the same state. Keep a small checklist for clean environments so future releases can confirm that the guide still works. Send recurring product issues to the SDK team with the smallest example that demonstrates the friction.`,
    },
  },
  {
    kind: "articles", tracks: ["platform", "backend"], goals: ["craft", "interviews"], tags: ["observability", "kubernetes", "go", "rust"], categories: ["Infrastructure"],
    experience: "senior",
    item: {
      id: "measure-a-rollout-from-the-user-side",
      title: "Measure a rollout from the user side",
      category: "Infrastructure",
      coverImage: "/articles/covers/measure-a-rollout-from-the-user-side.webp",
      minutes: 4,
      body: `Choose a signal tied to a user action, such as the proportion of exports that complete within two minutes. Check how often the action happens, which regions and clients use it, and what the signal looks like during a normal hour.

During the rollout, compare the cohort running the new version with a cohort still on the previous one. Use service metrics and traces to explain a difference if one appears. Keep the rollout paused long enough to observe the outcome when jobs run asynchronously.

Write down when to pause further rollout, when to roll back, and what to check afterward. Include one way to verify that customers who began an operation during the rollout can still finish it.`,
    },
  },
  {
    kind: "articles", tracks: ["founding", "product", "fullstack", "exploring"], goals: ["craft", "switch"], tags: ["typescript", "react", "nextjs", "postgresql"], categories: ["Early-stage engineering"],
    item: {
      id: "ship-the-first-useful-workflow",
      title: "Ship one useful workflow in the first release",
      category: "Early-stage engineering",
      coverImage: "/articles/covers/ship-the-first-useful-workflow.webp",
      minutes: 4,
      body: `Start with the action that makes a customer want to return. For a shared inbox, that could mean taking an unassigned message from receipt to a reply. Identify who needs access, how the message arrives, and how the team knows it has been handled.

List the steps someone can do manually for the first few customers. An engineer can import a sample inbox and an account owner can invite teammates by hand. Spend your implementation time on the steps customers have to trust on their own, including error recovery and avoiding duplicate replies.

Watch an early customer complete the workflow and write down what interrupts them. If they ask who last replied, ask them to show which decisions depend on that information. Their answer can help you decide whether to ship a simple activity entry or invest in a broader history view.`,
    },
  },

  {
    kind: "courses", tracks: ["frontend", "backend", "fullstack", "platform", "product", "security", "devrel", "founding", "exploring"],
    goals: ["craft", "switch", "job"], tags: ["javascript", "typescript", "react"], categories: ["Engineering practice"],
    experience: "beginner",
    item: { id: "ignite-2-0" },
  },
  {
    kind: "courses", tracks: ["frontend", "backend", "fullstack", "platform", "product", "ai", "fde", "security", "devrel", "founding", "exploring"],
    goals: ["interviews", "job", "ai"], tags: ["typescript", "python"], categories: ["Interview practice"],
    proficiency: "occasional",
    item: { id: "ai-enabled-engineering-interviews" },
  },
  {
    kind: "courses", tracks: ["ai", "fde"],
    goals: ["ai", "switch", "craft"], tags: ["python", "typescript", "evals"], categories: ["Applied AI"],
    proficiency: "regular",
    item: { id: "ai-engineer-accelerator" },
  },
];
