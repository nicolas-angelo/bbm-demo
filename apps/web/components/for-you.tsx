import type { Article } from "@repo/shared/tracks";
import { cn } from "cn";
import { Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

export function ForYou({ articles }: { articles: Article[] }) {
  const total = articles.length;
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
        {articles.map((article) => (
          <CarouselItem key={article.id} className={itemStyle}>
            <Link
              href={`/articles/${encodeURIComponent(article.id)}`}
              className="group/article block h-full rounded-xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              <Card className="h-full gap-0 pt-0 pb-4 ring-inset">
                <div className="relative aspect-[2/1] overflow-hidden bg-muted">
                  <Image
                    src={article.coverImage}
                    alt=""
                    fill
                    sizes={imageSizes}
                    className="object-cover"
                  />
                </div>
                <CardHeader className="flex flex-1 flex-col gap-2 pt-4">
                  <Badge variant="outline">{article.category}</Badge>
                  <CardTitle>
                    <h3 className="text-base font-semibold wrap-anywhere group-hover/article:underline">{article.title}</h3>
                  </CardTitle>
                  <p className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {article.minutes} min read
                  </p>
                </CardHeader>
              </Card>
            </Link>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  );
}
