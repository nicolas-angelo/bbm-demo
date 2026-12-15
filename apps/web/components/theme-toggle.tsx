"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";

const subscribeToMount = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribeToMount, () => true, () => false);
  const nextTheme = mounted && resolvedTheme === "dark" ? "light" : "dark";
  const ThemeIcon = nextTheme === "light" ? Sun : Moon;

  return (
    <Button variant="outline" size="icon" aria-label={`Switch to ${nextTheme} mode`} onClick={() => setTheme(nextTheme)}>
      <ThemeIcon aria-hidden="true" />
    </Button>
  );
}
