import type { Article } from "@repo/shared/tracks";
import { Devdotto } from "@thesvg/react";
import Substack from "@thesvg/react/substack";
import { cn } from "cn";
import { ArrowUpRight, Clock, Newspaper } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import type { ExternalArticle } from "@/lib/article-feeds";

const linkStyle = "group/article block h-full rounded-xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

function ArticleCard({ title, coverImage, label, minutes, source, imageSizes }: {
  title: string;
  coverImage?: string;
  label: string;
  minutes?: number;
  source?: string;
  imageSizes: string;
}) {
  const substackCover = coverImage?.startsWith("https://substackcdn.com/image/");
  const isDev = source === "DEV Community";
  const platform = isDev ? "dev.to" : source?.endsWith(" · Substack") ? "Substack" : undefined;
  return (
    <Card className="h-full gap-0 pt-0 ring-inset">
      <div className="relative grid aspect-[2/1] place-items-center overflow-hidden bg-muted">
        {coverImage ? (
          <Image
            src={coverImage}
            alt=""
            fill
            unoptimized={substackCover}
            referrerPolicy={substackCover ? "no-referrer" : undefined}
            sizes={imageSizes}
            className="object-cover"
          />
        ) : (
          <div className="grid size-14 place-items-center rounded-xl bg-background text-muted-foreground">
            <Newspaper className="size-6" aria-hidden="true" />
          </div>
        )}
        {platform && (
          <Badge className={cn(
            "pointer-events-none absolute top-2 left-2 z-10 h-7 px-2.5 shadow-sm",
            isDev ? "border-white/20 bg-black text-white" : "border-black/10 bg-white text-black",
          )}>
            {platform}
          </Badge>
        )}
      </div>
      <CardHeader className="flex flex-1 flex-col gap-2 pt-4 pb-3">
        {isDev && (
          <Devdotto
            aria-hidden="true"
            className="size-6 self-start bg-[linear-gradient(transparent_25%,white_25%_75%,transparent_75%)]"
          />
        )}
        {platform === "Substack" && <Substack aria-hidden="true" className="size-4 self-start" />}
        {!platform && <Badge variant="outline">{label}</Badge>}
        <CardTitle>
          <h3 className="text-base font-semibold wrap-anywhere group-hover/article:underline">{title}</h3>
        </CardTitle>
      </CardHeader>
      {(minutes || source) && (
        <CardFooter className={cn("mt-auto gap-2 border-0 bg-transparent py-2.5 text-xs text-muted-foreground", !source && "pt-0")}>
          {minutes && (
            <span className="inline-flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden="true" />
              {minutes} min read
            </span>
          )}
          {source && (
            <span className="ml-auto">
              <ArrowUpRight className="block size-4" aria-hidden="true" />
              <span className="sr-only">Opens in a new tab</span>
            </span>
          )}
        </CardFooter>
      )}
    </Card>
  );
}

export function ForYou({ articles, external = [] }: { articles: Article[]; external?: ExternalArticle[] }) {
  const total = articles.length + external.length;
  if (!total) return null;
  const itemStyle = total === 1
    ? "sm:basis-1/2 lg:basis-1/3"
    : cn(
        "basis-[84%]",
        total === 2 ? "sm:basis-[56%]" : "sm:basis-[44%]",
        total > 3 && "lg:basis-[30%]",
      );
  const imageSizes = total === 1
    ? "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
    : `${total > 3 ? "(min-width: 1024px) 30vw, " : ""}(min-width: 640px) ${total === 2 ? 56 : 44}vw, 84vw`;

  return (
    <Carousel aria-labelledby="for-you-title" opts={{ align: "start" }}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="for-you-title" className="text-xl font-semibold tracking-tight">For You</h2>
        {total > 1 && (
          <div className="flex gap-2">
            <CarouselPrevious className="static" size="icon" />
            <CarouselNext className="static" size="icon" />
          </div>
        )}
      </div>
      <CarouselContent className="py-1">
        {Array.from({ length: Math.max(articles.length, external.length) }, (_, index) => {
          const article = articles[index];
          const story = external[index];
          return [
            article && (
              <CarouselItem key={article.id} className={itemStyle}>
                <Link href={`/articles/${encodeURIComponent(article.id)}`} className={linkStyle}>
                  <ArticleCard {...article} label={article.category} imageSizes={imageSizes} />
                </Link>
              </CarouselItem>
            ),
            story && (
              <CarouselItem key={story.url} className={itemStyle}>
                <a href={story.url} target="_blank" rel="noopener noreferrer" className={linkStyle}>
                  <ArticleCard {...story} label={story.source} imageSizes={imageSizes} />
                </a>
              </CarouselItem>
            ),
          ];
        })}
      </CarouselContent>
    </Carousel>
  );
}
