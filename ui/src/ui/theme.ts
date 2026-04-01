export type ThemeName = "claw" | "knot" | "dash" | "paper" | "contrast";
export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme =
  | "dark"
  | "light"
  | "openknot"
  | "openknot-light"
  | "dash"
  | "dash-light"
  | "paper"
  | "paper-light"
  | "contrast"
  | "contrast-light";

export type ThemeOption = {
  id: ThemeName;
  label: string;
  description: string;
  icon: string;
  dark: ResolvedTheme;
  light: ResolvedTheme;
  preview: {
    surface: string;
    accent: string;
    highlight: string;
  };
};

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "claw",
    label: "Claw",
    description: "The signature OpenClaw control-room palette.",
    icon: "🦀",
    dark: "dark",
    light: "light",
    preview: {
      surface: "#161920",
      accent: "#ff5c5c",
      highlight: "#14b8a6",
    },
  },
  {
    id: "knot",
    label: "Knot",
    description: "Cooler teal contrast for a calmer workspace.",
    icon: "🪢",
    dark: "openknot",
    light: "openknot-light",
    preview: {
      surface: "#102326",
      accent: "#14b8a6",
      highlight: "#7dd3fc",
    },
  },
  {
    id: "dash",
    label: "Dash",
    description: "A crisp blue operator view with field-report energy.",
    icon: "📊",
    dark: "dash",
    light: "dash-light",
    preview: {
      surface: "#111827",
      accent: "#3b82f6",
      highlight: "#a78bfa",
    },
  },
  {
    id: "paper",
    label: "Paper",
    description: "Warm editorial tones with softer contrast.",
    icon: "📄",
    dark: "paper",
    light: "paper-light",
    preview: {
      surface: "#f5efe5",
      accent: "#9a3412",
      highlight: "#3f3cbb",
    },
  },
  {
    id: "contrast",
    label: "High Contrast",
    description: "Sharper borders and stronger contrast for accessibility.",
    icon: "◐",
    dark: "contrast",
    light: "contrast-light",
    preview: {
      surface: "#0b0b0c",
      accent: "#facc15",
      highlight: "#ffffff",
    },
  },
];

const THEME_MAP = new Map(THEME_OPTIONS.map((option) => [option.id, option]));

export const VALID_THEME_NAMES = new Set<ThemeName>(THEME_OPTIONS.map((option) => option.id));
export const VALID_THEME_MODES = new Set<ThemeMode>(["system", "light", "dark"]);

type ThemeSelection = { theme: ThemeName; mode: ThemeMode };

const LEGACY_MAP: Record<string, ThemeSelection> = {
  defaultTheme: { theme: "claw", mode: "dark" },
  docsTheme: { theme: "claw", mode: "light" },
  lightTheme: { theme: "knot", mode: "dark" },
  landingTheme: { theme: "knot", mode: "dark" },
  newTheme: { theme: "knot", mode: "dark" },
  dark: { theme: "claw", mode: "dark" },
  light: { theme: "claw", mode: "light" },
  openknot: { theme: "knot", mode: "dark" },
  fieldmanual: { theme: "dash", mode: "dark" },
  clawdash: { theme: "dash", mode: "light" },
  paper: { theme: "paper", mode: "dark" },
  notebook: { theme: "paper", mode: "light" },
  contrast: { theme: "contrast", mode: "dark" },
  hc: { theme: "contrast", mode: "light" },
  system: { theme: "claw", mode: "system" },
};

export function prefersLightScheme(): boolean {
  if (typeof globalThis.matchMedia !== "function") {
    return false;
  }
  return globalThis.matchMedia("(prefers-color-scheme: light)").matches;
}

export function resolveSystemTheme(): ResolvedTheme {
  return prefersLightScheme() ? "light" : "dark";
}

export function parseThemeSelection(
  themeRaw: unknown,
  modeRaw: unknown,
): { theme: ThemeName; mode: ThemeMode } {
  const theme = typeof themeRaw === "string" ? themeRaw : "";
  const mode = typeof modeRaw === "string" ? modeRaw : "";

  const normalizedTheme = VALID_THEME_NAMES.has(theme as ThemeName)
    ? (theme as ThemeName)
    : (LEGACY_MAP[theme]?.theme ?? "claw");
  const normalizedMode = VALID_THEME_MODES.has(mode as ThemeMode)
    ? (mode as ThemeMode)
    : (LEGACY_MAP[theme]?.mode ?? "system");

  return { theme: normalizedTheme, mode: normalizedMode };
}

function resolveMode(mode: ThemeMode): "light" | "dark" {
  if (mode === "system") {
    return prefersLightScheme() ? "light" : "dark";
  }
  return mode;
}

export function resolveTheme(theme: ThemeName, mode: ThemeMode): ResolvedTheme {
  const resolvedMode = resolveMode(mode);
  const selected = THEME_MAP.get(theme) ?? THEME_MAP.get("claw");
  if (!selected) {
    return resolvedMode === "light" ? "light" : "dark";
  }
  return resolvedMode === "light" ? selected.light : selected.dark;
}
