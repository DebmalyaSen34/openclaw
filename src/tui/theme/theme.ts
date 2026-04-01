import type {
  EditorTheme,
  MarkdownTheme,
  SelectListTheme,
  SettingsListTheme,
} from "@mariozechner/pi-tui";
import chalk from "chalk";
import { highlight, supportsLanguage } from "cli-highlight";
import type { SearchableSelectListTheme } from "../components/searchable-select-list.js";
import { createSyntaxTheme } from "./syntax-theme.js";

const DARK_TEXT = "#E8E3D5";
const LIGHT_TEXT = "#1E1E1E";
const XTERM_LEVELS = [0, 95, 135, 175, 215, 255] as const;
const LIGHT_THEME_ALIASES = new Set([
  "light",
  "openknot-light",
  "knot-light",
  "dash-light",
  "paper-light",
  "contrast-light",
]);
const DARK_THEME_ALIASES = new Set([
  "dark",
  "claw",
  "openknot",
  "knot",
  "dash",
  "paper",
  "contrast",
]);

function getExplicitThemeSelection(): string | null {
  const explicit = process.env.OPENCLAW_THEME?.trim().toLowerCase();
  return explicit ? explicit : null;
}

function channelToSrgb(value: number): number {
  const normalized = value / 255;
  return normalized <= 0.03928 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
}

function relativeLuminanceRgb(r: number, g: number, b: number): number {
  const red = channelToSrgb(r);
  const green = channelToSrgb(g);
  const blue = channelToSrgb(b);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function relativeLuminanceHex(hex: string): number {
  return relativeLuminanceRgb(
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  );
}

function contrastRatio(background: number, foregroundHex: string): number {
  const foreground = relativeLuminanceHex(foregroundHex);
  const lighter = Math.max(background, foreground);
  const darker = Math.min(background, foreground);
  return (lighter + 0.05) / (darker + 0.05);
}

function pickHigherContrastText(r: number, g: number, b: number): boolean {
  const background = relativeLuminanceRgb(r, g, b);
  return contrastRatio(background, LIGHT_TEXT) >= contrastRatio(background, DARK_TEXT);
}

function isLightBackground(): boolean {
  const explicit = getExplicitThemeSelection();
  if (explicit && LIGHT_THEME_ALIASES.has(explicit)) {
    return true;
  }
  if (explicit && DARK_THEME_ALIASES.has(explicit)) {
    return false;
  }

  const colorfgbg = process.env.COLORFGBG;
  if (colorfgbg && colorfgbg.length <= 64) {
    const sep = colorfgbg.lastIndexOf(";");
    const bg = Number.parseInt(sep >= 0 ? colorfgbg.slice(sep + 1) : colorfgbg, 10);
    if (bg >= 0 && bg <= 255) {
      if (bg <= 15) {
        return bg === 7 || bg === 15;
      }
      if (bg >= 232) {
        return bg >= 244;
      }
      const cubeIndex = bg - 16;
      const bVal = XTERM_LEVELS[cubeIndex % 6];
      const gVal = XTERM_LEVELS[Math.floor(cubeIndex / 6) % 6];
      const rVal = XTERM_LEVELS[Math.floor(cubeIndex / 36)];
      return pickHigherContrastText(rVal, gVal, bVal);
    }
  }
  return false;
}

/** Whether the terminal has a light background. Exported for testing only. */
export const lightMode = isLightBackground();

export const darkPalette = {
  text: "#E8E3D5",
  dim: "#7B7F87",
  accent: "#F6C453",
  accentSoft: "#F2A65A",
  border: "#3C414B",
  userBg: "#2B2F36",
  userText: "#F3EEE0",
  systemText: "#9BA3B2",
  toolPendingBg: "#1F2A2F",
  toolSuccessBg: "#1E2D23",
  toolErrorBg: "#2F1F1F",
  toolTitle: "#F6C453",
  toolOutput: "#E1DACB",
  quote: "#8CC8FF",
  quoteBorder: "#3B4D6B",
  code: "#F0C987",
  codeBlock: "#1E232A",
  codeBorder: "#343A45",
  link: "#7DD3A5",
  error: "#F97066",
  success: "#7DD3A5",
} as const;

export const lightPalette = {
  text: "#1E1E1E",
  dim: "#5B6472",
  accent: "#B45309",
  accentSoft: "#C2410C",
  border: "#5B6472",
  userBg: "#F3F0E8",
  userText: "#1E1E1E",
  systemText: "#4B5563",
  toolPendingBg: "#EFF6FF",
  toolSuccessBg: "#ECFDF5",
  toolErrorBg: "#FEF2F2",
  toolTitle: "#B45309",
  toolOutput: "#374151",
  quote: "#1D4ED8",
  quoteBorder: "#2563EB",
  code: "#92400E",
  codeBlock: "#F9FAFB",
  codeBorder: "#92400E",
  link: "#047857",
  error: "#DC2626",
  success: "#047857",
} as const;

export const openKnotDarkPalette = {
  ...darkPalette,
  accent: "#14B8A6",
  accentSoft: "#2DD4BF",
  border: "#28555A",
  userBg: "#143236",
  userText: "#E7FFFB",
  systemText: "#9DC2BF",
  toolPendingBg: "#10292B",
  toolTitle: "#2DD4BF",
  toolOutput: "#D7F8F4",
  quote: "#7DD3FC",
  quoteBorder: "#2F6F78",
  code: "#5EEAD4",
  codeBlock: "#0F2023",
  codeBorder: "#28555A",
  link: "#5EEAD4",
  success: "#5EEAD4",
} as const;

export const openKnotLightPalette = {
  ...lightPalette,
  accent: "#0D9488",
  accentSoft: "#0F766E",
  border: "#7FAFAD",
  userBg: "#E7F8F6",
  userText: "#103B39",
  systemText: "#456D6A",
  toolPendingBg: "#ECFEFB",
  toolTitle: "#0D9488",
  toolOutput: "#134E4A",
  quote: "#0F766E",
  quoteBorder: "#0D9488",
  code: "#0F766E",
  codeBlock: "#F4FFFD",
  codeBorder: "#7FAFAD",
  link: "#0F766E",
  success: "#0F766E",
} as const;

export const dashDarkPalette = {
  ...darkPalette,
  accent: "#3B82F6",
  accentSoft: "#60A5FA",
  border: "#334155",
  userBg: "#172554",
  userText: "#E0EAFF",
  systemText: "#A7B6D4",
  toolPendingBg: "#111C34",
  toolTitle: "#60A5FA",
  toolOutput: "#DBEAFE",
  quote: "#93C5FD",
  quoteBorder: "#3B82F6",
  code: "#93C5FD",
  codeBlock: "#0F172A",
  codeBorder: "#334155",
  link: "#60A5FA",
  success: "#86EFAC",
} as const;

export const dashLightPalette = {
  ...lightPalette,
  accent: "#2563EB",
  accentSoft: "#1D4ED8",
  border: "#6B7A99",
  userBg: "#EFF6FF",
  userText: "#172554",
  systemText: "#475569",
  toolTitle: "#2563EB",
  toolOutput: "#1E3A8A",
  quote: "#2563EB",
  quoteBorder: "#1D4ED8",
  code: "#1D4ED8",
  codeBlock: "#F8FAFC",
  codeBorder: "#2563EB",
  link: "#1D4ED8",
} as const;

export const paperDarkPalette = {
  ...darkPalette,
  text: "#E8DED0",
  dim: "#A08E7D",
  accent: "#F59E0B",
  accentSoft: "#FBBF24",
  border: "#554437",
  userBg: "#2B211B",
  userText: "#FFF8EF",
  systemText: "#C7B9A8",
  toolPendingBg: "#211914",
  toolSuccessBg: "#1D2918",
  toolErrorBg: "#301A1F",
  toolTitle: "#F59E0B",
  toolOutput: "#E8DED0",
  quote: "#60A5FA",
  quoteBorder: "#4C76B8",
  code: "#FBBF24",
  codeBlock: "#171310",
  codeBorder: "#554437",
  link: "#84CC16",
  error: "#FB7185",
  success: "#84CC16",
} as const;

export const paperLightPalette = {
  ...lightPalette,
  text: "#463529",
  dim: "#8A7566",
  accent: "#9A3412",
  accentSoft: "#C2410C",
  border: "#BDA78B",
  userBg: "#EFE5D6",
  userText: "#23170F",
  systemText: "#6A5749",
  toolPendingBg: "#FFF7ED",
  toolSuccessBg: "#F7FEE7",
  toolErrorBg: "#FFF1F2",
  toolTitle: "#9A3412",
  toolOutput: "#463529",
  quote: "#4338CA",
  quoteBorder: "#4338CA",
  code: "#9A3412",
  codeBlock: "#FFF8EF",
  codeBorder: "#BDA78B",
  link: "#4338CA",
  error: "#BE123C",
  success: "#4D7C0F",
} as const;

export const contrastDarkPalette = {
  ...darkPalette,
  text: "#F8F8FB",
  dim: "#C0C3CE",
  accent: "#FACC15",
  accentSoft: "#FDE047",
  border: "#FFFFFF",
  userBg: "#0D0D10",
  userText: "#FFFFFF",
  systemText: "#D4D7E1",
  toolPendingBg: "#101013",
  toolSuccessBg: "#0E1E13",
  toolErrorBg: "#251115",
  toolTitle: "#FACC15",
  toolOutput: "#FFFFFF",
  quote: "#22D3EE",
  quoteBorder: "#FACC15",
  code: "#FACC15",
  codeBlock: "#050506",
  codeBorder: "#FFFFFF",
  link: "#22D3EE",
  error: "#FB7185",
  success: "#4ADE80",
} as const;

export const contrastLightPalette = {
  ...lightPalette,
  text: "#111114",
  dim: "#3F3F46",
  accent: "#2563EB",
  accentSoft: "#1D4ED8",
  border: "#09090B",
  userBg: "#F4F4F5",
  userText: "#000000",
  systemText: "#27272A",
  toolTitle: "#09090B",
  toolOutput: "#111114",
  quote: "#0F766E",
  quoteBorder: "#2563EB",
  code: "#111114",
  codeBlock: "#FFFFFF",
  codeBorder: "#09090B",
  link: "#2563EB",
  error: "#E11D48",
  success: "#0F766E",
} as const;

function resolvePalette() {
  switch (getExplicitThemeSelection()) {
    case "openknot":
    case "knot":
      return openKnotDarkPalette;
    case "openknot-light":
    case "knot-light":
      return openKnotLightPalette;
    case "dash":
      return dashDarkPalette;
    case "dash-light":
      return dashLightPalette;
    case "paper":
      return paperDarkPalette;
    case "paper-light":
      return paperLightPalette;
    case "contrast":
      return contrastDarkPalette;
    case "contrast-light":
      return contrastLightPalette;
    default:
      return lightMode ? lightPalette : darkPalette;
  }
}

export const palette = resolvePalette();

const fg = (hex: string) => (text: string) => chalk.hex(hex)(text);
const bg = (hex: string) => (text: string) => chalk.bgHex(hex)(text);

const syntaxTheme = createSyntaxTheme(fg(palette.code), lightMode);

/**
 * Highlight code with syntax coloring.
 * Returns an array of lines with ANSI escape codes.
 */
function highlightCode(code: string, lang?: string): string[] {
  try {
    // Auto-detect can be slow for very large blocks; prefer explicit language when available.
    // Check if language is supported, fall back to auto-detect
    const language = lang && supportsLanguage(lang) ? lang : undefined;
    const highlighted = highlight(code, {
      language,
      theme: syntaxTheme,
      ignoreIllegals: true,
    });
    return highlighted.split("\n");
  } catch {
    // If highlighting fails, return plain code
    return code.split("\n").map((line) => fg(palette.code)(line));
  }
}

export const theme = {
  fg: fg(palette.text),
  assistantText: (text: string) => text,
  dim: fg(palette.dim),
  accent: fg(palette.accent),
  accentSoft: fg(palette.accentSoft),
  success: fg(palette.success),
  error: fg(palette.error),
  header: (text: string) => chalk.bold(fg(palette.accent)(text)),
  system: fg(palette.systemText),
  userBg: bg(palette.userBg),
  userText: fg(palette.userText),
  toolTitle: fg(palette.toolTitle),
  toolOutput: fg(palette.toolOutput),
  toolPendingBg: bg(palette.toolPendingBg),
  toolSuccessBg: bg(palette.toolSuccessBg),
  toolErrorBg: bg(palette.toolErrorBg),
  border: fg(palette.border),
  bold: (text: string) => chalk.bold(text),
  italic: (text: string) => chalk.italic(text),
};

export const markdownTheme: MarkdownTheme = {
  heading: (text) => chalk.bold(fg(palette.accent)(text)),
  link: (text) => fg(palette.link)(text),
  linkUrl: (text) => chalk.dim(text),
  code: (text) => fg(palette.code)(text),
  codeBlock: (text) => fg(palette.code)(text),
  codeBlockBorder: (text) => fg(palette.codeBorder)(text),
  quote: (text) => fg(palette.quote)(text),
  quoteBorder: (text) => fg(palette.quoteBorder)(text),
  hr: (text) => fg(palette.border)(text),
  listBullet: (text) => fg(palette.accentSoft)(text),
  bold: (text) => chalk.bold(text),
  italic: (text) => chalk.italic(text),
  strikethrough: (text) => chalk.strikethrough(text),
  underline: (text) => chalk.underline(text),
  highlightCode,
};

const baseSelectListTheme: SelectListTheme = {
  selectedPrefix: (text) => fg(palette.accent)(text),
  selectedText: (text) => chalk.bold(fg(palette.accent)(text)),
  description: (text) => fg(palette.dim)(text),
  scrollInfo: (text) => fg(palette.dim)(text),
  noMatch: (text) => fg(palette.dim)(text),
};

export const selectListTheme: SelectListTheme = baseSelectListTheme;

export const filterableSelectListTheme = {
  ...baseSelectListTheme,
  filterLabel: (text: string) => fg(palette.dim)(text),
};

export const settingsListTheme: SettingsListTheme = {
  label: (text, selected) =>
    selected ? chalk.bold(fg(palette.accent)(text)) : fg(palette.text)(text),
  value: (text, selected) => (selected ? fg(palette.accentSoft)(text) : fg(palette.dim)(text)),
  description: (text) => fg(palette.systemText)(text),
  cursor: fg(palette.accent)("→ "),
  hint: (text) => fg(palette.dim)(text),
};

export const editorTheme: EditorTheme = {
  borderColor: (text) => fg(palette.border)(text),
  selectList: selectListTheme,
};

export const searchableSelectListTheme: SearchableSelectListTheme = {
  ...baseSelectListTheme,
  searchPrompt: (text) => fg(palette.accentSoft)(text),
  searchInput: (text) => fg(palette.text)(text),
  matchHighlight: (text) => chalk.bold(fg(palette.accent)(text)),
};
