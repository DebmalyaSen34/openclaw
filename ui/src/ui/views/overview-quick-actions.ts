import { html } from "lit";
import { icons } from "../icons.ts";

export type OverviewQuickActionsProps = {
  onNavigate: (tab: string) => void;
  onRefresh: () => void;
};

export function renderOverviewQuickActions(props: OverviewQuickActionsProps) {
  return html`
    <section class="ov-quick-actions">
      <button class="btn ov-quick-action-btn" @click=${() => props.onNavigate("chat")}>
        <span class="nav-item__icon">${icons.messageSquare}</span>
        Jump into chat
      </button>
      <button class="btn ov-quick-action-btn" @click=${() => props.onNavigate("channels")}>
        <span class="nav-item__icon">${icons.link}</span>
        Connect channels
      </button>
      <button class="btn ov-quick-action-btn" @click=${() => props.onNavigate("sessions")}>
        <span class="nav-item__icon">${icons.monitor}</span>
        Resume sessions
      </button>
      <button class="btn ov-quick-action-btn" @click=${() => props.onNavigate("appearance")}>
        <span class="nav-item__icon">${icons.spark}</span>
        Style the dashboard
      </button>
      <button class="btn ov-quick-action-btn" @click=${() => props.onNavigate("cron")}>
        <span class="nav-item__icon">${icons.zap}</span>
        Automations
      </button>
      <button class="btn ov-quick-action-btn" @click=${() => props.onRefresh()}>
        <span class="nav-item__icon">${icons.loader}</span>
        Refresh everything
      </button>
    </section>
  `;
}
