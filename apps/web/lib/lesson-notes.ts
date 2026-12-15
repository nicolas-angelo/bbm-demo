import "server-only";

import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import { unified } from "unified";

type NotesNode = {
  type: string;
  name?: string | null;
  attributes?: readonly unknown[];
  children?: NotesNode[];
};

const parser = unified().use(remarkParse).use(remarkMdx);

function supportsNode(node: NotesNode): boolean {
  if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") {
    if (node.name !== "Callout" || node.attributes?.length !== 0) return false;
  } else if (node.type.startsWith("mdx")) {
    return false;
  }

  return node.children?.every(supportsNode) ?? true;
}

export function validateLessonNotes(source: string): string | null {
  try {
    if (supportsNode(parser.parse(source))) return null;
    return "Use Markdown or a <Callout> block. Imports, JavaScript, and other JSX components aren’t supported.";
  } catch {
    return "Check your MDX syntax. Wrap literal code or braces in backticks.";
  }
}
