import type { ComponentProps } from "react";
import Markdown from "react-markdown";
import remarkMdx from "remark-mdx";

import { validateLessonNotes } from "@/lib/lesson-notes";

type MarkdownProps = ComponentProps<typeof Markdown>;

const handlers: NonNullable<MarkdownProps["remarkRehypeOptions"]>["handlers"] = {
  mdxJsxFlowElement(state, node) {
    return { type: "element", tagName: "aside", properties: {}, children: state.all(node) };
  },
  mdxJsxTextElement(state, node) {
    return { type: "element", tagName: "span", properties: {}, children: state.all(node) };
  },
};

const components: MarkdownProps["components"] = {
  h1: ({ children }) => <h3 className="font-heading text-xl font-semibold">{children}</h3>,
  h2: ({ children }) => <h3 className="font-heading text-lg font-semibold">{children}</h3>,
  h3: ({ children }) => <h4 className="font-heading text-base font-semibold">{children}</h4>,
  ul: ({ children }) => <ul className="list-disc pl-6">{children}</ul>,
  ol: ({ children, start }) => <ol start={start} className="list-decimal pl-6">{children}</ol>,
  blockquote: ({ children }) => <blockquote className="border-l-2 pl-4 text-muted-foreground">{children}</blockquote>,
  pre: ({ children }) => <pre className="overflow-x-auto rounded-lg border bg-muted p-4 text-sm">{children}</pre>,
  code: ({ children }) => <code className="font-mono text-sm">{children}</code>,
  a: ({ children, href }) => <a href={href} className="text-foreground underline underline-offset-4">{children}</a>,
  aside: ({ children }) => <aside className="rounded-lg border border-primary/30 bg-primary/10 p-4">{children}</aside>,
  span: ({ children }) => <span className="rounded-sm bg-primary/10 px-1">{children}</span>,
};

export function LessonNotes({ source }: { source: string }) {
  const supportsMdx = validateLessonNotes(source) === null;
  return (
    <div className="flex min-w-0 flex-col gap-4 text-base/7 wrap-anywhere">
      <Markdown
        components={components}
        remarkPlugins={supportsMdx ? [remarkMdx] : []}
        remarkRehypeOptions={supportsMdx ? { handlers } : undefined}
        skipHtml
      >
        {source}
      </Markdown>
    </div>
  );
}
