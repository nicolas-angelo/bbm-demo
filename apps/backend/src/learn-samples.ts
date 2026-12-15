import type { Course, VideoSource } from "@repo/shared/learn";

const demoVideo: VideoSource = { type: "vimeo", url: "https://vimeo.com/1084537" };

type SampleCourse = Pick<Course, "slug" | "title" | "description" | "category"> & {
  coverImage: string;
  modules: Omit<Course["modules"][number], "video" | "durationMinutes">[];
};

const samples: SampleCourse[] = [
  {
    slug: "ignite-2-0",
    title: "Ignite 2.0",
    category: "Interview preparation",
    description: "Interview as a next-generation engineer in the AI era. Make your experience easy to discover, turn real work into strong hiring signals, and show up ready for recruiter screens.",
    coverImage: "/courses/covers/ignite-2-0.webp",
    modules: [
      {
        slug: "recruiting-in-the-ai-era",
        title: "How hiring finds you now",
        description: "Map the path from automated discovery to a conversation with a human.",
        body: `Recruiting teams may use AI-assisted search, résumé parsing, summaries, or screening tools before a human spends much time on your application. The order and level of automation vary by employer. A recruiter and a hiring manager may also be looking for different things.

Read a posting and separate the requirements into role scope, technical skills, and evidence of impact. For each important requirement, identify where someone can find honest evidence for it in your résumé, LinkedIn profile, or portfolio.

**Practice:** Take one target job and mark the first three things a recruiting system can match and the first three things you want a human reviewer to remember. Rewrite one weak signal so both can understand it.`,
      },
      {
        slug: "linkedin-for-humans-and-ai",
        title: "LinkedIn for humans and AI search",
        description: "Write a profile that recruiters can find and quickly understand.",
        body: `[LinkedIn Recruiter’s AI-assisted search](https://www.linkedin.com/help/recruiter/answer/a1673601) turns plain-language searches into structured criteria. Make your real skills, role titles, and locations easy to find in the fields that describe them. Add context in your Experience section so a recruiter can tell how you used a skill.

Use your headline to name the work you do and a specific area of strength. Open your About section with the kinds of problems you solve. In Experience, attach relevant skills to projects you can discuss. Use Featured to surface one or two work samples you have permission to share.

**Practice:** Write a recruiter’s search query for your target role, then check which parts of your profile would answer it. Read your headline and most recent role aloud. They should still sound like you.`,
      },
      {
        slug: "signals-that-earn-a-conversation",
        title: "Résumé and LinkedIn signals that earn a conversation",
        description: "Turn vague claims into evidence a recruiter or hiring manager can act on.",
        body: `A useful résumé bullet names what you owned, what changed, and how you know. “Built a support-triage prototype and measured handoff accuracy on 50 labeled tickets” gives a hiring manager a concrete question to ask. Use numbers only when you can explain where they came from.

Choose a few signals for each target role. An engineering manager might look for the decisions you owned, the systems you shipped, and the trade-offs you can defend. A recruiter also needs clear dates, role names, and scope. Keep those facts consistent across your résumé and profile.

**Practice:** Rewrite three bullets from one project. For each, prepare the evidence and one follow-up about your personal contribution. Ask a partner what they would want to discuss after a 30-second skim.`,
      },
      {
        slug: "recruiter-screens",
        title: "Get ready for the screening call",
        description: "Rehearse the short conversation that sets up the rest of the interview.",
        body: `A recruiter screen often covers your recent work, why this role fits, practical constraints, and what the next rounds involve. Some teams add a technical screen or an automated assessment. Ask what the process includes and which AI tools, if any, are allowed.

Prepare a 60-second introduction, two project examples, and a short explanation of why you’re interested in the team. Have your timeline and work preferences ready. If compensation comes up, ask about the range and how the role is leveled.

**Practice:** Run a 15-minute mock screen. Ask your partner to interrupt, request a shorter answer, and ask what you personally owned on a project. End with a question about the next round.`,
      },
      {
        slug: "ai-fundamentals-for-interviews",
        title: "AI fundamentals you can explain",
        description: "Speak clearly about what AI systems can do, where they fail, and how you verify them.",
        body: `Be ready to explain model context, structured output, retrieval, tool calls, and evaluation in plain language. Know that a fluent answer can still be wrong, model behavior can vary across runs, and an agent’s tool permissions matter as much as its instructions.

Pick a project you actually worked on or built for practice. Explain what you gave the model, how you checked its output, and what happened when it got something wrong. Mention a trade-off you made around latency, cost, privacy, or accuracy.

**Practice:** Teach a non-specialist the difference between retrieving a source and checking an answer against it. Then answer “How would you know if this stopped working after a model update?”`,
      },
      {
        slug: "your-interview-evidence-kit",
        title: "Build your interview evidence kit",
        description: "Put your profile, project stories, and outreach into one repeatable routine.",
        body: `Assemble one target job, a tailored résumé, a profile headline, and two project stories. Each story should cover the situation, your decision, the result, and what you learned. Include one example where an AI-generated suggestion failed review and you corrected it.

Choose a work sample that demonstrates a role requirement. Write a short outreach message that makes the connection between that requirement and the work sample. Keep personal or employer-confidential information out of what you share.

**Practice:** Have a partner read only your résumé and LinkedIn headline. Ask what role they would consider you for and which project they would ask about. Use their answer to revise your materials.`,
      },
    ],
  },
  {
    slug: "ai-enabled-engineering-interviews",
    title: "AI-Enabled Engineering Interviews",
    category: "Technical interviewing",
    description: "Master AI-assisted development interviews. Work through interactive coding exercises, direct an agent with clear constraints, and prove your solution with tests and sound engineering judgment.",
    coverImage: "/courses/covers/ai-enabled-engineering-interviews.webp",
    modules: [
      {
        slug: "the-interactive-coding-round",
        title: "Inside the AI-assisted coding round",
        description: "Understand the task, the tool rules, and what interviewers can observe.",
        body: `An AI-assisted round might ask you to modify a starter repo, debug a feature, or build something small while an interviewer follows your workflow. Confirm whether AI is allowed, whether prompts can include the provided code, and whether you need to explain your tool use.

Clarify the requirement, inspect the relevant files, and describe one way you’ll check the result. Interviewers can observe how you scope work, handle uncertainty, react to a wrong suggestion, and explain decisions when challenged. A finished diff only tells part of that story.

**Practice:** Spend 25 minutes adding a filter to a starter app. Narrate your first decision, identify one edge case, and reserve the final five minutes to explain the diff and run a check.`,
      },
      {
        slug: "prompt-engineering-101",
        title: "Prompt engineering 101",
        description: "Give the agent enough context to produce a focused, reviewable change.",
        body: `State the goal, relevant files or behavior, constraints, and acceptance criteria. Include an example when the expected behavior is ambiguous. Ask the agent to surface assumptions before changing the repo and to report which checks it actually ran.

For example, ask it to add case-insensitive filtering using the existing input component, preserve the empty state, and add one test for mixed-case input. Review what it proposes. If it changes the whole data layer, narrow the scope and explain why.

**Practice:** Write two prompts for the same bug, one vague and one with acceptance criteria. Compare the diffs for scope, correctness, and how much work it takes to review them.`,
      },
      {
        slug: "agent-skills-and-plugins",
        title: "Give your agent the right skills and plugins",
        description: "Use reusable instructions and tools where they improve the result.",
        body: `A skill gives an agent a repeatable procedure, such as following a repo’s component conventions or running its test suite. A plugin can package capabilities such as skills or integrations, depending on the host. Choose something that helps with the current task and explain the choice.

Read the instructions and check what the tool can access before enabling it. In an interview, use the provided environment and only install or connect tools you’re allowed to use. Keep the task grounded in the code and documentation you can inspect.

**Practice:** Run the same frontend change with and without a repo-specific review skill. Find one issue the skill caught, and judge whether it was worth the extra context.`,
      },
      {
        slug: "tests-and-agent-evals",
        title: "Prove the change with tests and evals",
        description: "Check program behavior and agent behavior with different kinds of evidence.",
        body: `Use software tests for deterministic behavior such as validation, state transitions, or API contracts. Use agent evals for behaviors that can vary, such as selecting the right tool, respecting a constraint, or producing a grounded response. Give each eval a fixture and an observable pass condition.

When an agent writes a patch, review the assertions as closely as the implementation. A passing test that skips the relevant path or repeats the implementation does little to establish correctness. Run a focused test, an edge case, and the relevant existing checks.

**Practice:** Build a small eval table for a support assistant. Include a successful lookup, a missing record, and a request outside its allowed scope. Add a deterministic test for the lookup function itself.`,
      },
      {
        slug: "vibe-coding-vs-engineering",
        title: "Vibe coding and engineering ownership",
        description: "Show the judgment that matters when an AI-generated demo looks convincing.",
        body: `Fast prompting can produce a useful prototype. In an interview, evidence of engineering ownership comes from explaining the behavior, reviewing the diff, keeping constraints intact, and knowing what remains uncertain. Hiring decisions vary, but a candidate who can verify and explain their work gives an interviewer clearer evidence than a demo alone.

Say what you accepted, what you rejected, and why. If there’s a bug you cannot finish, show your current hypothesis, a focused reproduction, and the next check you would run. Avoid claiming a check passed when you did not run it.

**Practice:** Review an AI-generated patch that looks correct at first glance. Ask a partner to challenge a trade-off or supply an edge case. Be ready to change your mind based on the result.`,
      },
      {
        slug: "bonus-plan-delegate-and-go-fast",
        title: "Bonus: Plan mode, subagents, and fast mode",
        description: "Save time on complex exercises with techniques that go beyond a basic prompt.",
        body: `Use plan mode when the task crosses files, you need to compare approaches, or an assumption could send the implementation in the wrong direction. Review the plan and choose concrete checkpoints before editing.

Delegate independent work, such as finding existing tests or reviewing a bounded diff, when the tool supports subagents. Give each one a clear output and integrate the findings yourself. Keep the critical path under your control.

Use fast mode, where available, for short iterations, narrow lookups, or simple fixes. Spend the saved time on verification rather than increasing the scope. Check the tool rules before using any of these features in an interview.

**Practice:** Repeat a timed exercise using a short plan and one delegated task. Compare time to a verified solution and explain what you would keep or drop next time.`,
      },
    ],
  },
  {
    slug: "ai-engineer-accelerator",
    title: "The AI Engineer Accelerator",
    category: "Applied AI engineering",
    description: "A hands-on blueprint for starting or transitioning into specialized AI engineering roles. Explore Forward Deployed and Applied AI work, then build the tools, harness, skills, and product interfaces behind a dependable agent.",
    coverImage: "/courses/covers/ai-engineer-accelerator.webp",
    modules: [
      {
        slug: "choose-an-ai-engineering-role",
        title: "Choose your entry point into AI engineering",
        description: "Compare Forward Deployed Engineering, Applied AI, and AI platform work.",
        body: `A Forward Deployed Engineer often works alongside customers to turn a problem into a production deployment. The work can span discovery, prototyping, integration, adoption, and support. An Applied AI engineer often owns a product capability, such as retrieval or an agent workflow, and improves it through experimentation and evals. Platform work often focuses on shared infrastructure, observability, reliability, or deployment. Titles and boundaries vary across teams.

Map what you already know to one of these roles. Backend experience helps with tools and integrations, frontend experience helps with interaction and trust, and domain expertise helps you choose useful eval cases.

**Practice:** Pick a role and outline a 30-day transition project. Name the user, a measurable outcome, and the artifact you’ll use to show what you learned.`,
      },
      {
        slug: "build-an-mcp-server",
        title: "Build an MCP server",
        description: "Give a model client a well-defined way to use a tool and read context.",
        body: `Use a toy knowledge base to build a small server with the [Model Context Protocol SDK](https://modelcontextprotocol.io/docs/develop/build-server). Expose a read-only search tool with a narrow input schema, and consider a resource for a document the host can read directly. Make successful results and empty results easy for a client to distinguish.

Document the boundary between the host, your server, and the data source. Validate input, handle failures explicitly, and keep the example limited to data you control. Inspect the available capabilities from a compatible client.

**Practice:** Query the server with a matching term, an unknown term, and invalid input. Explain when you would expose a resource instead of adding another tool.`,
      },
      {
        slug: "build-an-agent-harness",
        title: "Build an agent harness",
        description: "Design the loop around a model so it can run, stop, retry, and be evaluated.",
        body: `A harness provides the runtime around an agent. Start with a model, instructions, a small set of typed tools, state, and a stop condition. Decide where to enforce time and step limits, how to record tool calls, and what to show users when a dependency fails.

Add one action that requires confirmation and make repeat runs safe. Record a trace that shows what happened without collecting sensitive input. Evaluate a successful run, a failed tool call, and a task that exceeds your budget.

**Practice:** Sketch the loop and then build a local assistant that retrieves a source and proposes a draft for review. Demonstrate how it stops and what evidence it leaves for debugging.`,
      },
      {
        slug: "author-agent-skills-and-plugins",
        title: "Author agent skills and plugins",
        description: "Package repeatable workflows and decide what belongs in an integration.",
        body: `Choose a task that recurs, such as preparing a project handoff. Author a skill that states when to use it, what inputs it needs, what steps to follow, and how to verify the result. Keep the main instructions short and put supporting examples in separate files when your host supports it.

At the plugin level, decide which skills and tools belong together, what permissions each one needs, and how users can install or update it. Host packaging conventions differ, so document the one you target.

**Practice:** Give your skill to a partner working in a clean project. Watch where they need extra context. Add one test case that should trigger the skill and another that should leave it unused.`,
      },
      {
        slug: "langchain-and-ai-sdk",
        title: "Compare LangChain and the Vercel AI SDK",
        description: "Build the same small agent in two stacks and compare the trade-offs.",
        body: `Rebuild one tool-calling workflow with the same input schema and eval cases in both stacks. Explore [LangChain](https://docs.langchain.com/oss/python/langchain/agents) for agent and tool composition, and [Vercel AI SDK](https://ai-sdk.dev/docs/agents/overview) for a TypeScript workflow with structured outputs and streaming. Include LangGraph when you want to study explicit workflow state.

Compare how each approach handles state, tool errors, streaming, tests, and deployment in the app you actually want to build. Keep the business logic and test fixtures independent of the model provider where that helps you compare results.

**Practice:** Run five identical cases across both builds. Present one trade-off that would make you choose each stack.`,
      },
      {
        slug: "eve-and-chat-sdk",
        title: "Run an agent with eve and connect it with Chat SDK",
        description: "Separate agent execution from the chat surface people interact with.",
        body: `Explore [Vercel’s eve](https://vercel.com/eve) as a runtime for durable agents with tools, skills, and sessions. Compare it with [Chat SDK](https://vercel.com/kb/guide/chat-sdk-and-eve), which handles the messaging surface and adapters. Keeping those roles clear helps you decide where to own session state, authorization, and delivery.

Start with a local interaction before connecting a chat provider. Map a conversation thread to an agent session and define how duplicate events or a failed response should behave. Include a way for the user to know whether work is ongoing or finished.

**Practice:** Sketch a chat adapter around the assistant you already built. Show which part receives the event, which part runs the agent, and which part sends the response back.`,
      },
      {
        slug: "capstone-from-demo-to-deployment",
        title: "Capstone: Ship a small, defensible AI system",
        description: "Turn the fundamentals into a portfolio project for your target role.",
        body: `Choose a narrow workflow for a real user and baseline the manual task. Combine a typed tool, a documented skill, an agent harness, and a simple interface. Include an evaluation set, a latency or cost budget, and one clear path for human review.

For a Forward Deployed Engineering portfolio, emphasize discovery, integration constraints, and how you would measure adoption. For Applied AI, emphasize experimental results, failure analysis, and an iteration plan. Show the result and explain what you would do before exposing it to more users.

**Practice:** Record a short demo with one success and one recoverable failure. Add a README with the architecture, local reproduction steps, and the evidence that supports your design decisions.`,
      },
    ],
  },
];

export const sampleCourses = samples.map(({ modules, ...course }) => ({
  ...course,
  modules: modules.map((module) => ({ ...module, video: demoVideo, durationMinutes: null })),
}));
