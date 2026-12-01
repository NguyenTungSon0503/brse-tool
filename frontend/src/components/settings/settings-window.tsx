import * as React from "react";
import { cn } from "@/lib/utils";

/* ---------- SettingsWindow: 880px window, kanji sidebar ---------- */
export interface SettingsNavItem { id: string; glyph: string; label: string; badge?: React.ReactNode }
export interface SettingsWindowProps {
  nav: SettingsNavItem[];
  active: string;
  onNavigate?: (id: string) => void;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}
export function SettingsWindow({ nav, active, onNavigate, title, description, actions, children, className }: SettingsWindowProps) {
  return (
    <div className={cn("flex h-[600px] w-[880px] shrink-0 overflow-hidden rounded-xl border border-line bg-surface shadow-window", className)}>
      <nav aria-label="Mục cài đặt" className="flex w-[208px] shrink-0 flex-col gap-0.5 border-r border-line bg-sunken p-2">
        <div className="px-2 pb-3 pt-2 text-[13px] font-semibold text-ink">Cài đặt</div>
        {nav.map((n) => {
          const on = n.id === active;
          return (
            <button
              type="button"
              key={n.id}
              aria-current={on ? "page" : undefined}
              onClick={() => onNavigate?.(n.id)}
              className={cn("flex items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus", on ? "bg-surface font-medium text-ink shadow-raise" : "text-ink-muted hover:text-ink")}
            >
              <span lang="ja" aria-hidden="true" className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-xs font-jp text-[13px] font-semibold", on ? "bg-ai text-ai-ink" : "bg-surface text-ink-muted")}>{n.glyph}</span>
              <span className="flex-1 truncate">{n.label}</span>
              {n.badge}
            </button>
          );
        })}
      </nav>
      <div className="flex min-w-[360px] flex-1 flex-col">
        <header className="flex flex-wrap items-start gap-x-4 gap-y-3 border-b border-line px-6 py-4">
          <div className="min-w-[220px] flex-1">
            <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
            {description && <p className="mt-0.5 text-[13px] text-ink-muted">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

/* ---------- SettingsGroup / SettingsRow ---------- */
export function SettingsGroup({ title, children, className }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("px-6 py-4", className)}>
      {title && <h3 className="mb-1 text-[13px] font-semibold text-ink">{title}</h3>}
      <div className="divide-y divide-line">{children}</div>
    </section>
  );
}
export interface SettingsRowProps { label: string; description?: React.ReactNode; control?: React.ReactNode; children?: React.ReactNode; htmlFor?: string }
export function SettingsRow({ label, description, control, children, htmlFor }: SettingsRowProps) {
  return (
    <div className="py-3">
      <div className="flex flex-wrap items-start gap-x-6 gap-y-2">
        <div className="min-w-[200px] flex-1">
          <label htmlFor={htmlFor} className="block text-[14px] font-medium text-ink">{label}</label>
          {description && <div className="mt-0.5 max-w-[52ch] text-[13px] leading-5 text-ink-muted">{description}</div>}
        </div>
        {control && <div className="shrink-0 pt-0.5">{control}</div>}
      </div>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
