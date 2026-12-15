import type { Course, VideoSource } from "@repo/shared/learn";

const demoVideo: VideoSource = { type: "vimeo", url: "https://vimeo.com/1084537" };

type SampleCourse = Pick<Course, "slug" | "title" | "description" | "category"> & {
  modules: Omit<Course["modules"][number], "video" | "durationMinutes">[];
};

const samples: SampleCourse[] = [
  {
    slug: "frontend-foundations",
    title: "Frontend Foundations",
    category: "Web engineering",
    description: "Build interfaces that stay understandable, accessible, and responsive as they grow.",
    modules: [
      {
        slug: "start-with-structure",
        title: "Start with structure",
        description: "Give a page meaningful HTML before deciding how it should look.",
        body: `Sketch the page as headings, lists, forms, and landmarks. Semantic HTML gives the browser a useful default experience and lets assistive technologies describe the same structure to readers.

Put content in its reading order before adding grids or flex layouts. Use a link for navigation and a button for an action. Give each input a visible label and make error messages actionable.

For the exercise, build a small job board with two openings, a search filter, and a detail panel. A reader should be able to find the title and location of a role, open its description, and return to the results. Sketch those three actions before writing any markup.

Start with a page heading and group the results in a list. Each preview can have a heading and a short description. Link the heading to the detail panel or a dedicated detail page so the destination can be reached from a keyboard, a new tab, or a shared URL.

Label the search field clearly and put it before the results. Try a search that matches nothing and give the reader a clear way to recover. Write the empty-state message before adding visual polish so the useful instruction stays visible.

List the landmarks you actually need. A header can carry site-wide navigation, while the main landmark carries the job search itself. Avoid giving every wrapper an accessibility label. Apply a label where it helps readers distinguish two regions of the same kind.

Add one decoration that supports the visual design, such as an icon next to the location. Check what happens when the icon is hidden from assistive technology. If the text communicates the same information, the icon can stay decorative.

Now turn off CSS and complete the main task with the keyboard. Pause at each control and say out loud what it does. Then try an unusually long company name and role title. The reading order should make sense, and every action should remain easy to discover.

Compare the plain layout with the styled version. Choose one change that improves orientation, such as making the results heading more prominent or placing the search form closer to the list. Keep the underlying HTML structure consistent across both versions.`,
      },
      {
        slug: "design-across-viewport-sizes",
        title: "Design across viewport sizes",
        description: "Use flexible layouts and introduce breakpoints when the content needs them.",
        body: `Start with the narrowest width your interface will support. Give each element a reachable focus target and sufficient space for its text. Introduce a new column when the content has room, rather than picking a breakpoint for each device.

Grid is useful when rows and columns need shared alignment. Flexbox works well when elements need to share space across one axis. Use intrinsic sizing and let text wrap before reaching for fixed pixels.

Take a page with a sidebar and a main section. Try it at 320, 768, and 1440 pixels, then increase browser text size. Check for clipping and horizontal overflow at every size.`,
      },
      {
        slug: "measure-the-experience",
        title: "Measure the experience",
        description: "Turn layout, performance, and accessibility checks into a repeatable workflow.",
        body: `Choose a user task to measure before opening a performance tool. For example, record how long it takes to see a search result, change a filter, and open an item.

Use browser DevTools to look at layout shifts and inspect the network waterfall. Reserve space for content with a known aspect ratio and defer expensive work until the user needs it.

Check the main task with both a keyboard and a narrow viewport. Write down one bottleneck, make one change, and measure it under the same conditions so you can explain the result.`,
      },
    ],
  },
  {
    slug: "system-design-in-practice",
    title: "System Design in Practice",
    category: "Architecture",
    description: "Work from requirements to a design you can explain, test, and evolve.",
    modules: [
      {
        slug: "frame-the-problem",
        title: "Frame the problem",
        description: "Ask questions that bound the design and uncover real trade-offs.",
        body: `Before discussing databases or services, establish who uses the system and what they need to accomplish. Identify the critical flow and agree on one or two measurable constraints.

Estimate traffic with simple numbers. Separate writes from reads and ask whether peak demand has a predictable shape. The estimate is useful when it helps you choose between designs.

Practice by framing an event registration system. Write three questions that would change your architecture and make your assumptions explicit when you cannot answer them.`,
      },
      {
        slug: "trace-the-data",
        title: "Trace the data",
        description: "Follow one important request from input through persistence and response.",
        body: `Name the key entities and assign ownership for each one. Draw the smallest path that serves the critical user flow, then label what the system writes, reads, and returns at each boundary.

Make consistency requirements explicit. An attendee count can be slightly stale, but two users should not be promised the same last ticket. Use a constraint or an atomic update where the invariant is enforced.

Walk someone through one successful request, then one duplicate request. Identify the state you retain and what response the client should receive on a retry.`,
      },
      {
        slug: "design-for-failure",
        title: "Design for failure",
        description: "Choose failure behavior and define what to observe in production.",
        body: `Start with a dependency on the critical path. Decide which failures can be retried, which should return promptly, and which allow a degraded response. Specify a time budget before adding another retry.

Choose indicators that reflect what users experience. A queue depth can explain a slowdown, while end-to-end completion time tells you how much it matters. Assign an alert to the person or team who can act on it.

Practice by making sure payment confirmation can run twice without duplicating an order. Explain how you would detect a stuck workflow and recover it safely.`,
      },
    ],
  },
  {
    slug: "interview-playbook",
    title: "The Technical Interview Playbook",
    category: "Career development",
    description: "Practice an interview routine that makes your reasoning and engineering experience easy to follow.",
    modules: [
      {
        slug: "build-your-practice-loop",
        title: "Build your practice loop",
        description: "Structure each practice session so it has a measurable outcome.",
        body: `Choose one skill for each session, such as clarifying input or testing edge cases. Practice under conditions close to the interview, then review your work against the skill you chose.

Keep a short log. Record where you paused, what feedback you received, and one small change for the next session. Review the log every few sessions to notice patterns.

Start today with a short problem and a timer. Explain your assumptions out loud and record one specific improvement before choosing another problem.`,
      },
      {
        slug: "narrate-a-coding-problem",
        title: "Narrate a coding problem",
        description: "Communicate a proposed solution, constraints, and tests while you code.",
        body: `Restate the problem in your own words and test your interpretation with a small example. Ask about limits and invalid input so you understand what the implementation must handle.

Explain a straightforward solution before optimizing it. Name the operation that dominates its runtime, then describe what a different data structure would change.

After coding, run the example and an edge case through your solution. If something fails, describe the invariant that broke and make a targeted fix.`,
      },
      {
        slug: "explain-an-engineering-decision",
        title: "Explain an engineering decision",
        description: "Use a concrete project story to show your judgment and contribution.",
        body: `Pick a project with a real trade-off. Summarize the situation in a sentence, explain what you owned, and describe the alternatives your team considered.

Connect the decision to its outcome using whatever evidence you had. Include the limits of your evidence and describe one thing you would revisit with more time or better data.

Ask a practice partner to interrupt with a follow-up. Check that your answer explains both the technical choice and how you helped make it happen.`,
      },
    ],
  },
];

export const sampleCourses = samples.map(({ modules, ...course }) => ({
  ...course,
  modules: modules.map((module) => ({ ...module, video: demoVideo, durationMinutes: null })),
}));
