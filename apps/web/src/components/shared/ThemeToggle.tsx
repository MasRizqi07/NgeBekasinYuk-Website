"use client";

import { useIsMounted } from "@/lib/hooks/useIsMounted";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const ready = useIsMounted();
  const dark = ready && resolvedTheme === "dark";
  const Icon = dark ? Sun : Moon;

  return (
    <button
      type="button"
      disabled={!ready}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="size-11 flex items-center justify-center rounded-xl text-text-secondary hover:text-on-surface hover:bg-surface-subtle active:scale-95 disabled:opacity-50"
      aria-label={dark ? "Gunakan tema terang" : "Gunakan tema gelap"}
    >
      <Icon aria-hidden="true" className="size-5" />
    </button>
  );
}
