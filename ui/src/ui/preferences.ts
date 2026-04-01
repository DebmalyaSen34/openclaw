export type UiMode = "simple" | "advanced";
export type UiDensity = "comfortable" | "compact";
export type UiMotion = "full" | "reduced";
export type UiFontScale = "default" | "large";

export const VALID_UI_MODES = new Set<UiMode>(["simple", "advanced"]);
export const VALID_UI_DENSITIES = new Set<UiDensity>(["comfortable", "compact"]);
export const VALID_UI_MOTIONS = new Set<UiMotion>(["full", "reduced"]);
export const VALID_UI_FONT_SCALES = new Set<UiFontScale>(["default", "large"]);

export const DEFAULT_UI_MODE: UiMode = "advanced";
export const DEFAULT_UI_DENSITY: UiDensity = "comfortable";
export const DEFAULT_UI_MOTION: UiMotion = "full";
export const DEFAULT_UI_FONT_SCALE: UiFontScale = "default";

export function normalizeUiMode(value: unknown): UiMode {
  return typeof value === "string" && VALID_UI_MODES.has(value as UiMode)
    ? (value as UiMode)
    : DEFAULT_UI_MODE;
}

export function normalizeUiDensity(value: unknown): UiDensity {
  return typeof value === "string" && VALID_UI_DENSITIES.has(value as UiDensity)
    ? (value as UiDensity)
    : DEFAULT_UI_DENSITY;
}

export function normalizeUiMotion(value: unknown): UiMotion {
  return typeof value === "string" && VALID_UI_MOTIONS.has(value as UiMotion)
    ? (value as UiMotion)
    : DEFAULT_UI_MOTION;
}

export function normalizeUiFontScale(value: unknown): UiFontScale {
  return typeof value === "string" && VALID_UI_FONT_SCALES.has(value as UiFontScale)
    ? (value as UiFontScale)
    : DEFAULT_UI_FONT_SCALE;
}
