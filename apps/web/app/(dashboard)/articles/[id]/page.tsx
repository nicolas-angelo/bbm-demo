import { ArrowLeft, Clock } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getArticle } from "@/lib/learning";
import { navigation } from "@/lib/navigation";

export const metadata: Metadata = { title: "Article" };

type ArticleParams = Promise<{ id: string }>;

export default function ArticlePage({ params }: { params: ArticleParams }) {
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link href={navigation.dashboard.href} className={buttonVariants({ variant: "ghost", className: "w-fit" })}>
        <ArrowLeft data-icon="inline-start" aria-hidden="true" />
        Back to dashboard
      </Link>
      <Suspense fallback={<Skeleton className="h-72 w-full" role="status" aria-label="Loading article" />}>
        <ArticleContent params={params} />
      </Suspense>
    </div>
  );
}

async function ArticleContent({ params }: { params: ArticleParams }) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) notFound();

  return (
    <article className="flex flex-col gap-7">
      <header className="flex flex-col items-start gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="secondary">{article.category}</Badge>
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Clock className="size-4" aria-hidden="true" />
            {article.minutes} min read
          </span>
        </div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight wrap-anywhere sm:text-5xl">{article.title}</h1>
      </header>
      <div className="relative aspect-[2/1] overflow-hidden rounded-xl bg-muted">
        <Image src={article.coverImage} alt="" fill sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
      </div>
      <div className="flex max-w-prose flex-col gap-4 text-base/7 wrap-anywhere">
        {article.body.trim().split(/\n\s*\n/u).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
      </div>
    </article>
  );
}
