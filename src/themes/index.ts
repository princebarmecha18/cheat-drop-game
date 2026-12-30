import { academyTheme } from "./academy.ts";
import { classicTheme } from "./classic.ts";
import type { Theme } from "./types.ts";
import { warmLibraryTheme } from "./warmLibrary.ts";

export type { Theme } from "./types.ts";

/** Add a theme here and it appears in Settings. */
export const THEMES: Theme[] = [academyTheme, warmLibraryTheme, classicTheme];

const STORAGE_KEY = "passing_notes_theme_v1";

function loadTheme(): Theme {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
  } catch {
    return THEMES[0];
  }
}

let current = loadTheme();
if (typeof document !== "undefined") {
  document.documentElement.dataset.theme = current.id;
}

export function getTheme(): Theme {
  return current;
}

export function setTheme(id: string): void {
  current = THEMES.find((theme) => theme.id === id) ?? current;
  if (typeof document !== "undefined") {
    document.documentElement.dataset.theme = current.id;
  }
  try {
    localStorage.setItem(STORAGE_KEY, current.id);
  } catch {
    // The choice still applies for this session.
  }
}
