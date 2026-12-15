"use client";

import { getVimeoVideo, getYouTubeVideoId, type VideoSource } from "@repo/shared/learn";
import { useEffect, useRef } from "react";

const vimeoOrigin = "https://player.vimeo.com";
const youtubeOrigin = "https://www.youtube.com";
const embedPermissions = "autoplay; fullscreen; picture-in-picture; encrypted-media";

type MediaProps = { src: string; title: string; onPlaying: (playing: boolean) => void };
type YouTubePlayer = { destroy(): void };
type YouTubeAPI = {
  Player: new (
    element: HTMLIFrameElement,
    options: { events: { onStateChange(event: { data: number }): void; onError(): void } },
  ) => YouTubePlayer;
};
type YouTubeWindow = Window & { YT?: YouTubeAPI; onYouTubeIframeAPIReady?: () => void };

let youtubeAPI: Promise<YouTubeAPI> | undefined;

function loadYouTubeAPI() {
  const browser = window as YouTubeWindow;
  if (browser.YT?.Player) return Promise.resolve(browser.YT);
  if (youtubeAPI) return youtubeAPI;

  youtubeAPI = new Promise<YouTubeAPI>((resolve, reject) => {
    const previous = browser.onYouTubeIframeAPIReady;
    const script = document.createElement("script");
    browser.onYouTubeIframeAPIReady = () => {
      browser.onYouTubeIframeAPIReady = previous;
      const api = browser.YT;
      if (api?.Player) resolve(api);
      else reject(new Error("YouTube player API unavailable"));
      previous?.();
    };
    script.src = `${youtubeOrigin}/iframe_api`;
    script.async = true;
    script.onerror = () => {
      browser.onYouTubeIframeAPIReady = previous;
      script.remove();
      reject(new Error("YouTube player API could not load"));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    youtubeAPI = undefined;
    throw error;
  });

  return youtubeAPI;
}

function YouTubeMedia({ src, title, onPlaying }: MediaProps) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current) return;
    const iframe = document.createElement("iframe");
    const embedURL = new URL(src);
    embedURL.searchParams.set("origin", window.location.origin);
    iframe.src = embedURL.href;
    iframe.title = title;
    iframe.allow = embedPermissions;
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    host.current.append(iframe);

    let player: YouTubePlayer | undefined;
    void loadYouTubeAPI().then((api) => {
      if (!iframe.isConnected) return;
      player = new api.Player(iframe, {
        events: {
          onStateChange({ data }) {
            if (data === 1) onPlaying(true);
            if (data === 0 || data === 2 || data === -1 || data === 5) onPlaying(false);
          },
          onError: () => onPlaying(false),
        },
      });
    }).catch(() => {
      if (iframe.isConnected) onPlaying(false);
    });

    return () => {
      player?.destroy();
      iframe.remove();
    };
  }, [src, title, onPlaying]);

  return <div ref={host} className="absolute inset-0 [&>iframe]:size-full" />;
}

function VimeoMedia({ src, title, onPlaying }: MediaProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const ping = () => frame.current?.contentWindow?.postMessage({ method: "ping" }, vimeoOrigin);

  useEffect(() => {
    const playerWindow = frame.current?.contentWindow;
    if (!playerWindow) return;

    function receive(event: MessageEvent<unknown>) {
      if (event.origin !== vimeoOrigin || event.source !== playerWindow) return;

      let payload: unknown = event.data;
      if (typeof payload === "string") {
        try {
          payload = JSON.parse(payload);
        } catch {
          return;
        }
      }
      if (!payload || typeof payload !== "object") return;
      const message = payload as { event?: string; method?: string; value?: unknown };

      if (message.event === "ready" || message.method === "ping") {
        for (const eventName of ["play", "pause", "ended", "error"]) {
          playerWindow?.postMessage({ method: "addEventListener", value: eventName }, vimeoOrigin);
        }
        playerWindow?.postMessage({ method: "getPaused" }, vimeoOrigin);
      }
      if (message.event === "play") onPlaying(true);
      if (message.event === "pause" || message.event === "ended" || message.event === "error") onPlaying(false);
      if (message.method === "getPaused" && typeof message.value === "boolean") onPlaying(!message.value);
    }

    window.addEventListener("message", receive);
    playerWindow.postMessage({ method: "ping" }, vimeoOrigin);
    return () => window.removeEventListener("message", receive);
  }, [onPlaying]);

  return (
    <iframe
      ref={frame}
      src={src}
      title={title}
      allow={embedPermissions}
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      className="absolute inset-0 size-full"
      onLoad={ping}
    />
  );
}

export function CoursePlayerMedia({ source, title, onPlaying }: {
  source: VideoSource;
  title: string;
  onPlaying: (playing: boolean) => void;
}) {
  if (source.type === "asset") {
    return (
      <video
        aria-label={title}
        className="absolute inset-0 size-full"
        src={source.url}
        controls
        playsInline
        preload="metadata"
        onPlay={() => onPlaying(true)}
        onPause={() => onPlaying(false)}
        onEnded={() => onPlaying(false)}
        onError={() => onPlaying(false)}
      />
    );
  }

  if (source.type === "vimeo") {
    const video = getVimeoVideo(source.url);
    if (video) {
      const embedURL = new URL(`/video/${video.id}`, vimeoOrigin);
      if (video.hash) embedURL.searchParams.set("h", video.hash);
      return <VimeoMedia src={embedURL.href} title={title} onPlaying={onPlaying} />;
    }
  } else {
    const video = getYouTubeVideoId(source.url);
    if (video) {
      const src = `${youtubeOrigin}/embed/${video}?enablejsapi=1&playsinline=1`;
      return <YouTubeMedia src={src} title={title} onPlaying={onPlaying} />;
    }
  }

  return <p role="status" className="grid h-full place-items-center p-4 text-sm text-white">Video unavailable.</p>;
}
