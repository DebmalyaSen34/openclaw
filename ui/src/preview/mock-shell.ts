import "../styles.css";
import "../ui/app.ts";
import type { OpenClawApp } from "../ui/app.ts";
import {
  DEFAULT_UI_DENSITY,
  DEFAULT_UI_FONT_SCALE,
  DEFAULT_UI_MODE,
  DEFAULT_UI_MOTION,
  normalizeUiDensity,
  normalizeUiFontScale,
  normalizeUiMode,
  normalizeUiMotion,
} from "../ui/preferences.ts";
import type { UiSettings } from "../ui/storage.ts";
import { parseThemeSelection, resolveTheme, type ThemeMode, type ThemeName } from "../ui/theme.ts";

class PreviewWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  readyState = PreviewWebSocket.OPEN;

  addEventListener() {}

  removeEventListener() {}

  close() {
    this.readyState = PreviewWebSocket.CLOSED;
  }

  send() {}
}

const previewFetch: typeof fetch = async () =>
  new Promise<Response>(() => {
    // Intentionally unresolved. The preview shell stays connected through mocked state only.
  });

if (typeof window !== "undefined") {
  window.__OPENCLAW_CONTROL_UI_BASE_PATH__ = "/openclaw";
}

globalThis.WebSocket = PreviewWebSocket as unknown as typeof WebSocket;
globalThis.fetch = previewFetch;

type PreviewTab = "overview" | "appearance";

function parsePreviewTab(value: string | null): PreviewTab {
  return value === "overview" ? "overview" : "appearance";
}

function parseThemeName(value: string | null): ThemeName {
  return parseThemeSelection(value, "system").theme;
}

function parseThemeMode(value: string | null, fallbackTheme: ThemeName): ThemeMode {
  return parseThemeSelection(fallbackTheme, value).mode;
}

function applyPreviewDatasets(settings: UiSettings, theme: ThemeName, themeMode: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = resolveTheme(theme, themeMode);
  root.dataset.themeMode = themeMode;
  root.dataset.uiMode = settings.uiMode ?? DEFAULT_UI_MODE;
  root.dataset.uiDensity = settings.uiDensity ?? DEFAULT_UI_DENSITY;
  root.dataset.motion = settings.motionLevel ?? DEFAULT_UI_MOTION;
  root.dataset.fontScale = settings.fontScale ?? DEFAULT_UI_FONT_SCALE;
}

function buildPreviewSettings(search: URLSearchParams): {
  settings: UiSettings;
  theme: ThemeName;
  themeMode: ThemeMode;
  tab: PreviewTab;
} {
  const theme = parseThemeName(search.get("theme"));
  const themeMode = parseThemeMode(search.get("themeMode"), theme);
  const settings: UiSettings = {
    gatewayUrl: "wss://gateway.example/openclaw",
    token: "",
    sessionKey: "agent:ops:main",
    lastActiveSessionKey: "agent:ops:main",
    theme,
    themeMode,
    uiMode: normalizeUiMode(search.get("mode")) ?? DEFAULT_UI_MODE,
    uiDensity: normalizeUiDensity(search.get("density")) ?? DEFAULT_UI_DENSITY,
    motionLevel: normalizeUiMotion(search.get("motion")) ?? DEFAULT_UI_MOTION,
    fontScale: normalizeUiFontScale(search.get("fontScale")) ?? DEFAULT_UI_FONT_SCALE,
    chatFocusMode: false,
    chatShowThinking: true,
    chatShowToolCalls: true,
    splitRatio: 0.6,
    navCollapsed: false,
    navWidth: 244,
    navGroupsCollapsed: {},
  };
  return {
    settings,
    theme,
    themeMode,
    tab: parsePreviewTab(search.get("tab")),
  };
}

function mountPreview() {
  const search = new URLSearchParams(window.location.search);
  const { settings, theme, themeMode, tab } = buildPreviewSettings(search);
  const app = document.createElement("openclaw-app") as OpenClawApp;
  document.body.append(app);

  applyPreviewDatasets(settings, theme, themeMode);

  app.settings = settings;
  app.theme = theme;
  app.themeMode = themeMode;
  app.themeResolved = resolveTheme(theme, themeMode);
  app.connected = true;
  app.tab = tab;
  app.password = "";
  app.assistantName = "OpenClaw";
  app.assistantAvatar = null;
  app.assistantAgentId = "ops";
  app.sessionKey = settings.sessionKey;
  app.hello = {
    ok: true,
    snapshot: {
      uptimeMs: 6 * 60 * 60 * 1000,
      authMode: "token",
    },
    policy: {
      tickIntervalMs: 5_000,
    },
  } as never;
  app.presenceEntries = [{}, {}, {}, {}] as never;
  app.sessionsResult = {
    count: 38,
    sessions: [],
    nextCursor: null,
  } as never;
  app.channelsSnapshot = {
    channelOrder: ["discord", "slack", "telegram"],
    channelLabels: {
      discord: "Discord",
      slack: "Slack",
      telegram: "Telegram",
    },
    channelMeta: [
      { id: "discord", label: "Discord" },
      { id: "slack", label: "Slack" },
      { id: "telegram", label: "Telegram" },
    ],
    channelAccounts: {
      discord: [{ label: "Ops relay", status: "connected" }],
      slack: [{ label: "Support workspace", status: "connected" }],
      telegram: [{ label: "Pager bridge", status: "warning" }],
    },
  } as never;
  app.cronStatus = {
    enabled: true,
    nextWakeAtMs: Date.now() + 27 * 60 * 1000,
  } as never;
  app.attentionItems = [
    {
      id: "approvals",
      severity: "warning",
      title: "2 approvals waiting",
      detail: "One gateway exec request and one channel reconnect need attention.",
      actionLabel: "Open approvals",
      actionTab: "channels",
    },
    {
      id: "sessions",
      severity: "info",
      title: "6 active sessions",
      detail: "Two sessions were updated in the last ten minutes.",
      actionLabel: "Review sessions",
      actionTab: "sessions",
    },
  ] as never;
  app.overviewLogLines = [
    "[info] Control UI preview booted",
    "[info] Gateway health checks simulated",
    "[warn] Telegram bridge waiting on reconnection",
  ];
  app.requestUpdate();
}

mountPreview();
