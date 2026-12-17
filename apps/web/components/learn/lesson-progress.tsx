"use client";

import { Check } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import { updateLessonProgress } from "@/app/learn/progress-actions";
import { Button } from "@/components/ui/button";

const LessonProgressContext = createContext<{
  completed: boolean;
  pending: boolean;
  error: string | null;
  markStarted: () => void;
  markComplete: () => void;
} | null>(null);

export function LessonProgressProvider({ courseSlug, lessonSlug, children }: {
  courseSlug: string;
  lessonSlug: string;
  children: ReactNode;
}) {
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const startRecorded = useRef(false);

  useEffect(() => {
    let active = true;
    void updateLessonProgress(courseSlug, lessonSlug, "status").then((result) => {
      if (active && "completed" in result && result.completed) setCompleted(true);
    }).catch(() => {});
    return () => { active = false; };
  }, [courseSlug, lessonSlug]);

  const markStarted = useCallback(() => {
    if (startRecorded.current) return;
    startRecorded.current = true;
    void updateLessonProgress(courseSlug, lessonSlug, "start").then((result) => {
      if ("error" in result) startRecorded.current = false;
    }).catch(() => { startRecorded.current = false; });
  }, [courseSlug, lessonSlug]);

  const markComplete = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await updateLessonProgress(courseSlug, lessonSlug, "complete");
        if ("error" in result) {
          setError(result.error);
          return;
        }
        setCompleted(result.completed);
      } catch {
        setError("Could not save your progress. Try again.");
      }
    });
  };

  return (
    <LessonProgressContext.Provider value={{ completed, pending, error, markStarted, markComplete }}>
      {children}
    </LessonProgressContext.Provider>
  );
}

export function useRecordLessonPlayback(playing: boolean) {
  const markStarted = useContext(LessonProgressContext)?.markStarted;
  useEffect(() => {
    if (playing) markStarted?.();
  }, [markStarted, playing]);
}

export function LessonCompletion() {
  const progress = useContext(LessonProgressContext);
  if (!progress) return null;

  return (
    <div className="flex flex-col items-start gap-2">
      {progress.completed ? (
        <p role="status" className="flex items-center gap-2 text-sm font-medium">
          <Check className="size-4" aria-hidden="true" />
          Lesson complete
        </p>
      ) : (
        <Button type="button" onClick={progress.markComplete} disabled={progress.pending} className="w-full sm:w-auto">
          {progress.pending ? "Saving progress…" : "Mark complete"}
        </Button>
      )}
      {progress.error && <p role="alert" className="text-sm text-destructive">{progress.error}</p>}
    </div>
  );
}
