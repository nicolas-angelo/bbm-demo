import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";

import { PageIntro } from "@/components/learning-views";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { interviewPrompts } from "@/lib/learning";

export const metadata: Metadata = { title: "Interview Prep" };

export default async function InterviewsPage() {
  await auth.protect();

  return (
    <div className="flex flex-col gap-7">
      <PageIntro title="Interview Prep" description="Work through sample coding, system design, and behavioral interview questions." />
      <div className="grid gap-4 lg:grid-cols-3">
        {interviewPrompts.map((prompt) => (
          <Card id={prompt.category.toLowerCase().replaceAll(" ", "-")} key={prompt.title}>
            <CardHeader className="gap-2">
              <Badge variant="secondary" className="w-fit">{prompt.category}</Badge>
              <CardTitle><h2>{prompt.title}</h2></CardTitle>
              <CardDescription>{prompt.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <h3 className="text-sm font-medium">Points to cover</h3>
              <ul className="flex list-disc flex-col gap-2 ps-4 text-sm text-muted-foreground">
                {prompt.checkpoints.map((checkpoint) => <li key={checkpoint}>{checkpoint}</li>)}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
