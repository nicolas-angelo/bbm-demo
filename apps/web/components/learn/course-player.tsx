"use client";

import { useClerk } from "@clerk/nextjs";
import type { VideoSource } from "@repo/shared/learn";
import { Maximize2, Minimize2, Play, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { CoursePlayerMedia } from "./course-player-media";
import { useRecordLessonPlayback } from "./lesson-progress";
import { LessonSheetContext } from "./mobile-lesson-drawer";

type CourseVideoInfo = {
  id: string;
  title: string;
  source: VideoSource;
};

type VideoAnchor = { id: string; element: HTMLDivElement };
type PlayerState = {
  anchor: VideoAnchor | null;
  active: CourseVideoInfo | null;
  playing: boolean;
  closedId?: string;
};

type CoursePlayerContext = {
  activeId?: string;
  playingId?: string;
  attach(video: CourseVideoInfo, element: HTMLDivElement): () => void;
  select(video: CourseVideoInfo): void;
};

const PlayerContext = createContext<CoursePlayerContext | null>(null);
const inlineVisibilityThreshold = 0.15;
const idlePlayer: PlayerState = { anchor: null, active: null, playing: false };

export function CoursePlayerProvider({ children }: { children: ReactNode }) {
  const clerk = useClerk();
  const [state, setState] = useState(idlePlayer);
  useEffect(() => clerk.addListener(({ session }) => {
    if (session === null) setState(idlePlayer);
  }), [clerk]);

  const attach = useCallback((video: CourseVideoInfo, element: HTMLDivElement) => {
    setState((current) => {
      const preservePlayer = current.playing || current.active?.id === video.id || current.closedId === video.id;
      return {
        ...current,
        anchor: { id: video.id, element },
        active: preservePlayer ? current.active : video,
        closedId: current.closedId === video.id ? video.id : undefined,
      };
    });

    return () => {
      setState((current) => current.anchor?.element === element ? { ...current, anchor: null } : current);
    };
  }, []);

  const select = useCallback((video: CourseVideoInfo) => {
    setState((current) => ({ ...current, active: video, playing: false, closedId: undefined }));
  }, []);

  const setPlaying = useCallback((id: string, playing: boolean) => {
    setState((current) => {
      if (current.active?.id !== id || current.playing === playing) return current;
      return { ...current, playing };
    });
  }, []);

  const close = useCallback(() => {
    setState((current) => ({ ...current, closedId: current.active?.id, active: null, playing: false }));
  }, []);

  const active = state.active;
  const anchor = active?.id === state.anchor?.id ? state.anchor?.element ?? null : null;

  return (
    <PlayerContext.Provider value={{ activeId: active?.id, playingId: state.playing ? active?.id : undefined, attach, select }}>
      {children}
      {active && createPortal(
        <PlayerViewport
          video={active}
          anchor={anchor}
          playing={state.playing}
          setPlaying={setPlaying}
          close={close}
        />,
        document.body,
      )}
    </PlayerContext.Provider>
  );
}

export function LessonWatchView({ video, lessonPath, children, details }: {
  video: CourseVideoInfo;
  lessonPath: string;
  children: ReactNode;
  details: ReactNode;
}) {
  const pathname = usePathname();
  const stage = useRef<HTMLElement>(null);
  const [collapsedPath, setCollapsedPath] = useState<string | null>(null);
  const collapsed = collapsedPath === pathname;
  useLayoutEffect(() => {
    stage.current?.style.removeProperty("--lesson-video-offset");
  }, [pathname]);
  const context = useContext(PlayerContext);
  useRecordLessonPlayback(context?.playingId === video.id);
  if (!context) throw new Error("LessonWatchView requires a CoursePlayerProvider");

  const { activeId, attach, select } = context;
  const { id, title, source: { type, url } } = video;
  const attachRef = useCallback((element: HTMLDivElement | null) => {
    if (element) return attach({ id, title, source: { type, url } }, element);
  }, [attach, id, title, type, url]);

  return (
    <LessonSheetContext.Provider value={{
      collapsed,
      setCollapsed: (value) => setCollapsedPath(value ? pathname : null),
      moveVideo: (offset) => stage.current?.style.setProperty("--lesson-video-offset", `${offset}px`),
    }}>
      <div className={cn(pathname === lessonPath && "max-md:min-h-dvh max-md:bg-black")}>
        <section
          ref={stage}
          aria-label="Module video"
          className={cn(
            "grid items-center bg-black max-md:[padding-block:var(--lesson-video-offset,var(--lesson-video-snap,0px))]",
            collapsed && "[--lesson-video-snap:calc(max(0px,100dvh_-_3.5rem_-_56.25vw)/2)]",
          )}
        >
          <div ref={attachRef} data-course-video-anchor="" className="grid aspect-video w-full place-items-center">
            {activeId !== id && (
              <Button type="button" variant="outline" onClick={() => select(video)}>
                <Play data-icon="inline-start" aria-hidden="true" />
                Load video
              </Button>
            )}
          </div>
        </section>
        {children}
        {pathname === `${lessonPath}/details` && details}
      </div>
    </LessonSheetContext.Provider>
  );
}

function PlayerViewport({ video, anchor, playing, setPlaying, close }: {
  video: CourseVideoInfo;
  anchor: HTMLDivElement | null;
  playing: boolean;
  setPlaying: (id: string, playing: boolean) => void;
  close: () => void;
}) {
  const viewport = useRef<HTMLElement>(null);
  const [visibleAnchor, setVisibleAnchor] = useState<HTMLDivElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const inline = anchor !== null && visibleAnchor === anchor;
  const floating = playing && !inline;
  const handlePlaying = useCallback((value: boolean) => setPlaying(video.id, value), [setPlaying, video.id]);

  useLayoutEffect(() => {
    const player = viewport.current;
    if (!anchor || !player) return;

    let frame = 0;
    const measure = () => {
      const rect = anchor.getBoundingClientRect();
      player.style.setProperty("--course-player-top", `${rect.top}px`);
      player.style.setProperty("--course-player-left", `${rect.left}px`);
      player.style.setProperty("--course-player-width", `${rect.width}px`);
      player.style.setProperty("--course-player-height", `${rect.height}px`);
    };
    const scheduleMeasure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };

    measure();
    const intersections = new IntersectionObserver(([entry]) => {
      measure();
      setVisibleAnchor(entry.intersectionRatio >= inlineVisibilityThreshold ? anchor : null);
    }, { threshold: inlineVisibilityThreshold });
    intersections.observe(anchor);

    const resize = new ResizeObserver(measure);
    resize.observe(anchor);
    if (anchor.parentElement) resize.observe(anchor.parentElement, { box: "border-box" });
    resize.observe(document.body);
    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("scroll", scheduleMeasure, { capture: true, passive: true });

    return () => {
      intersections.disconnect();
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure, true);
    };
  }, [anchor]);

  return (
    <section
      ref={viewport}
      aria-label={floating ? "Floating course player" : "Course player"}
      aria-hidden={!inline && !floating}
      data-course-player={floating ? "floating" : inline ? "inline" : "hidden"}
      className={cn(
        "fixed overflow-hidden",
        floating
          ? "right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 rounded-xl border border-border bg-black shadow-xl sm:right-5 sm:bottom-5"
          : "top-(--course-player-top) left-(--course-player-left) z-10 h-(--course-player-height) w-(--course-player-width)",
        floating && (expanded
          ? "w-[min(42rem,calc(100vw-2.5rem),160dvh)]"
          : "w-[min(17rem,calc(100vw-1.5rem))] sm:w-84"),
        !inline && !floating && "invisible",
      )}
    >
      <div
        key={`${video.id}:${video.source.type}:${video.source.url}`}
        className={cn(
          "relative w-full bg-black",
          floating ? "aspect-video" : "h-full",
          floating && video.source.type === "youtube" && "min-h-[200px]",
        )}
      >
        <CoursePlayerMedia source={video.source} title={video.title} onPlaying={handlePlaying} />
      </div>
      {floating && (
        <div className="absolute top-1.5 right-1.5 flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="bg-black/35 text-white hover:bg-black/60 hover:text-white dark:hover:bg-black/60"
            aria-label={expanded ? "Shrink course player" : "Enlarge course player"}
            onClick={() => setExpanded((value) => !value)}
          >
            {expanded ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
          </Button>
          <Button type="button" variant="ghost" size="icon" className="bg-black/35 text-white hover:bg-black/60 hover:text-white dark:hover:bg-black/60" aria-label="Close course player" onClick={close}>
            <X aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
}
