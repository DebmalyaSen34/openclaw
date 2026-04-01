import { html, nothing, type TemplateResult } from "lit";
import { icons } from "../icons.ts";
import type { Tab } from "../navigation.ts";
import {
  DEFAULT_UI_DENSITY,
  DEFAULT_UI_FONT_SCALE,
  DEFAULT_UI_MODE,
  DEFAULT_UI_MOTION,
  type UiDensity,
  type UiFontScale,
  type UiMode,
  type UiMotion,
} from "../preferences.ts";
import type { UiSettings } from "../storage.ts";
import type { ThemeTransitionContext } from "../theme-transition.ts";
import { THEME_OPTIONS, type ThemeMode, type ThemeName } from "../theme.ts";

type AppearanceProps = {
  settings: UiSettings;
  connected: boolean;
  assistantName: string;
  theme: ThemeName;
  themeMode: ThemeMode;
  themeResolved: string;
  gatewayUrl: string;
  onSettingsChange: (next: UiSettings) => void;
  onNavigate: (tab: Tab) => void;
  setTheme: (theme: ThemeName, context?: ThemeTransitionContext) => void;
  setThemeMode: (mode: ThemeMode, context?: ThemeTransitionContext) => void;
};

type ChoiceOption<T extends string> = {
  id: T;
  label: string;
  description: string;
  icon: TemplateResult;
};

const UI_MODE_OPTIONS: ChoiceOption<UiMode>[] = [
  {
    id: "simple",
    label: "Simple",
    description: "Focus on chat, channels, sessions, and appearance.",
    icon: icons.spark,
  },
  {
    id: "advanced",
    label: "Advanced",
    description: "Expose the full operator surface, including debug and logs.",
    icon: icons.settings,
  },
];

const THEME_MODE_OPTIONS: ChoiceOption<ThemeMode>[] = [
  {
    id: "system",
    label: "System",
    description: "Follow your operating system appearance.",
    icon: icons.monitor,
  },
  {
    id: "light",
    label: "Light",
    description: "Force a bright workspace even when the OS is dark.",
    icon: icons.sun,
  },
  {
    id: "dark",
    label: "Dark",
    description: "Keep the dashboard in a darker operator mode.",
    icon: icons.moon,
  },
];

const DENSITY_OPTIONS: ChoiceOption<UiDensity>[] = [
  {
    id: "comfortable",
    label: "Comfortable",
    description: "More air, larger cards, and looser spacing.",
    icon: icons.panelLeftOpen,
  },
  {
    id: "compact",
    label: "Compact",
    description: "Tighter spacing so more control surfaces fit at once.",
    icon: icons.panelLeftClose,
  },
];

const MOTION_OPTIONS: ChoiceOption<UiMotion>[] = [
  {
    id: "full",
    label: "Full motion",
    description: "Keep transitions, hover lifts, and animated emphasis.",
    icon: icons.loader,
  },
  {
    id: "reduced",
    label: "Reduced motion",
    description: "Tone motion down for a calmer, more static interface.",
    icon: icons.circle,
  },
];

const FONT_SCALE_OPTIONS: ChoiceOption<UiFontScale>[] = [
  {
    id: "default",
    label: "Default type",
    description: "Balanced density for desktop and laptop screens.",
    icon: icons.fileText,
  },
  {
    id: "large",
    label: "Larger type",
    description: "Boost readability across cards, controls, and chat.",
    icon: icons.messageSquare,
  },
];

function renderChoiceGrid<T extends string>(props: {
  title: string;
  hint: string;
  options: ChoiceOption<T>[];
  active: T;
  onSelect: (value: T, context: ThemeTransitionContext | undefined) => void;
}) {
  return html`
    <section class="settings-appearance__section">
      <div>
        <h3 class="settings-appearance__heading">${props.title}</h3>
        <p class="settings-appearance__hint">${props.hint}</p>
      </div>
      <div class="settings-theme-grid">
        ${props.options.map(
          (option) => html`
            <button
              class="settings-theme-card ${option.id === props.active ? "settings-theme-card--active" : ""}"
              @click=${(event: Event) =>
                props.onSelect(option.id, {
                  element: (event.currentTarget as HTMLElement) ?? undefined,
                })}
            >
              <span class="settings-theme-card__icon">${option.icon}</span>
              <span class="settings-theme-card__copy">
                <span class="settings-theme-card__label">${option.label}</span>
                <span class="settings-theme-card__description">${option.description}</span>
              </span>
              ${
                option.id === props.active
                  ? html`<span class="settings-theme-card__check">${icons.check}</span>`
                  : html`<span class="settings-theme-card__meta">${option.id}</span>`
              }
            </button>
          `,
        )}
      </div>
    </section>
  `;
}

export function renderAppearance(props: AppearanceProps) {
  const uiMode = props.settings.uiMode ?? DEFAULT_UI_MODE;
  const uiDensity = props.settings.uiDensity ?? DEFAULT_UI_DENSITY;
  const motionLevel = props.settings.motionLevel ?? DEFAULT_UI_MOTION;
  const fontScale = props.settings.fontScale ?? DEFAULT_UI_FONT_SCALE;

  return html`
    <section class="appearance-page">
      <div class="appearance-hero card">
        <div class="appearance-hero__copy">
          <span class="appearance-kicker">Appearance Studio</span>
          <h2 class="appearance-hero__title">Make OpenClaw feel less like an admin panel and more like your daily workspace.</h2>
          <p class="appearance-hero__body">
            Choose the visual language, decide how much UI should stay visible, and tune spacing and motion without leaving the dashboard.
          </p>
          <div class="appearance-hero__actions">
            <button class="btn" @click=${() => props.onNavigate("chat")}>
              <span class="nav-item__icon">${icons.messageSquare}</span>
              Open chat
            </button>
            <button class="btn btn--ghost" @click=${() => props.onNavigate("channels")}>
              <span class="nav-item__icon">${icons.link}</span>
              Review channels
            </button>
          </div>
        </div>
        <div class="appearance-hero__status">
          <div class="appearance-status-card">
            <div class="appearance-status-card__label">Theme in use</div>
            <div class="appearance-status-card__value">
              ${THEME_OPTIONS.find((option) => option.id === props.theme)?.label ?? props.theme}
            </div>
            <div class="appearance-status-card__meta">${props.themeMode} mode</div>
          </div>
          <div class="appearance-status-card">
            <div class="appearance-status-card__label">Workspace</div>
            <div class="appearance-status-card__value">${uiMode === "simple" ? "Simple" : "Advanced"}</div>
            <div class="appearance-status-card__meta">${props.connected ? "Connected" : "Offline"} · ${props.assistantName || "OpenClaw"}</div>
          </div>
        </div>
      </div>

      <div class="appearance-grid">
        <div class="appearance-grid__main">
          <section class="settings-appearance__section">
            <div>
              <h3 class="settings-appearance__heading">Theme family</h3>
              <p class="settings-appearance__hint">
                Pick a visual direction first. Each family supports system, light, and dark modes.
              </p>
            </div>
            <div class="settings-theme-grid">
              ${THEME_OPTIONS.map(
                (option) => html`
                  <button
                    class="settings-theme-card settings-theme-card--preview ${
                      option.id === props.theme ? "settings-theme-card--active" : ""
                    }"
                    style=${`--theme-preview-surface:${option.preview.surface};--theme-preview-accent:${option.preview.accent};--theme-preview-highlight:${option.preview.highlight};`}
                    title=${option.description}
                    @click=${(event: Event) =>
                      props.setTheme(option.id, {
                        element: (event.currentTarget as HTMLElement) ?? undefined,
                      })}
                  >
                    <span class="settings-theme-card__preview" aria-hidden="true">
                      <span class="settings-theme-card__preview-surface"></span>
                      <span class="settings-theme-card__preview-accent"></span>
                      <span class="settings-theme-card__preview-highlight"></span>
                    </span>
                    <span class="settings-theme-card__copy">
                      <span class="settings-theme-card__label">${option.label}</span>
                      <span class="settings-theme-card__description">${option.description}</span>
                    </span>
                    ${
                      option.id === props.theme
                        ? html`<span class="settings-theme-card__check">${icons.check}</span>`
                        : nothing
                    }
                  </button>
                `,
              )}
            </div>
          </section>

          ${renderChoiceGrid({
            title: "Color mode",
            hint: "Control whether the chosen family follows the OS or stays fixed.",
            options: THEME_MODE_OPTIONS,
            active: props.themeMode,
            onSelect: (value, context) => props.setThemeMode(value, context),
          })}

          ${renderChoiceGrid({
            title: "Workspace mode",
            hint: "Simple mode trims the nav down to the essentials; advanced mode exposes the full control plane.",
            options: UI_MODE_OPTIONS,
            active: uiMode,
            onSelect: (value) => props.onSettingsChange({ ...props.settings, uiMode: value }),
          })}

          <div class="appearance-grid appearance-grid--stacked">
            ${renderChoiceGrid({
              title: "Density",
              hint: "Choose whether the dashboard breathes or packs more data into each screen.",
              options: DENSITY_OPTIONS,
              active: uiDensity,
              onSelect: (value) => props.onSettingsChange({ ...props.settings, uiDensity: value }),
            })}
            ${renderChoiceGrid({
              title: "Motion",
              hint: "Keep motion expressive or turn it down to a steadier, calmer UI.",
              options: MOTION_OPTIONS,
              active: motionLevel,
              onSelect: (value) =>
                props.onSettingsChange({ ...props.settings, motionLevel: value }),
            })}
          </div>
        </div>

        <div class="appearance-grid__side">
          ${renderChoiceGrid({
            title: "Font scale",
            hint: "Increase type size if you want a more readable control surface.",
            options: FONT_SCALE_OPTIONS,
            active: fontScale,
            onSelect: (value) => props.onSettingsChange({ ...props.settings, fontScale: value }),
          })}

          <section class="settings-appearance__section">
            <div>
              <h3 class="settings-appearance__heading">Live preview</h3>
              <p class="settings-appearance__hint">
                A quick read on how your current selections will feel across status, cards, and chat.
              </p>
            </div>
            <div class="appearance-preview">
              <div class="appearance-preview__topbar">
                <span class="appearance-preview__brand">OpenClaw</span>
                <span class="appearance-preview__pill ${props.connected ? "appearance-preview__pill--ok" : ""}">
                  ${props.connected ? "Gateway online" : "Gateway offline"}
                </span>
              </div>
              <div class="appearance-preview__grid">
                <article class="appearance-preview__card">
                  <span class="appearance-preview__eyebrow">Overview</span>
                  <strong class="appearance-preview__headline">Channels, sessions, and approvals are easier to scan.</strong>
                  <span class="appearance-preview__copy">Simple mode keeps the dashboard focused on what most operators do every day.</span>
                </article>
                <article class="appearance-preview__card appearance-preview__card--accent">
                  <span class="appearance-preview__eyebrow">Appearance</span>
                  <strong class="appearance-preview__headline">Theme family: ${THEME_OPTIONS.find((option) => option.id === props.theme)?.label ?? props.theme}</strong>
                  <span class="appearance-preview__copy">Density: ${uiDensity}. Motion: ${motionLevel}. Font size: ${fontScale}.</span>
                </article>
              </div>
              <div class="appearance-preview__chat">
                <div class="appearance-preview__bubble appearance-preview__bubble--user">Show me the sessions that need attention.</div>
                <div class="appearance-preview__bubble appearance-preview__bubble--assistant">
                  I found 3 sessions with unread tool output and 1 channel waiting for approval.
                </div>
              </div>
            </div>
          </section>

          <section class="settings-appearance__section">
            <div>
              <h3 class="settings-appearance__heading">Current connection</h3>
              <p class="settings-appearance__hint">A quick checkpoint so appearance work stays grounded in the active gateway.</p>
            </div>
            <div class="settings-info-grid">
              <div class="settings-info-row">
                <span class="settings-info-row__label">Gateway</span>
                <span class="settings-info-row__value mono">${props.gatewayUrl || "-"}</span>
              </div>
              <div class="settings-info-row">
                <span class="settings-info-row__label">Status</span>
                <span class="settings-info-row__value">
                  <span class="settings-status-dot ${props.connected ? "settings-status-dot--ok" : ""}"></span>
                  ${props.connected ? "Connected" : "Offline"}
                </span>
              </div>
              <div class="settings-info-row">
                <span class="settings-info-row__label">Assistant</span>
                <span class="settings-info-row__value">${props.assistantName || "OpenClaw"}</span>
              </div>
              <div class="settings-info-row">
                <span class="settings-info-row__label">Resolved palette</span>
                <span class="settings-info-row__value">${props.themeResolved}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </section>
  `;
}
