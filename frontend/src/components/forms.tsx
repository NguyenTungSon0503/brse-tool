import * as React from "react";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/* ---------- Field: label, control, hint or error ---------- */
export interface FieldProps { label: string; htmlFor?: string; hint?: React.ReactNode; error?: string; optional?: boolean; children: React.ReactNode; className?: string }
export function Field({ label, htmlFor, hint, error, optional, children, className }: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={htmlFor}>
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-muted">tuỳ chọn</span>}
      </Label>
      {children}
      {error ? <p className="text-[12px] text-shu">{error}</p> : hint ? <p className="text-[12px] text-ink-muted">{hint}</p> : null}
    </div>
  );
}

/* ---------- UsageMeter: spend against the monthly cap ---------- */
export interface UsageMeterProps { spent: number; cap: number; warnAt?: number; currency?: string }
const money = (n: number, c: string) => c + n.toFixed(2).replace(".", ",");
export function UsageMeter({ spent, cap, warnAt = 0.8, currency = "$" }: UsageMeterProps) {
  const ratio = Math.min(spent / cap, 1);
  const state = ratio >= 1 ? "stop" : ratio >= warnAt ? "warn" : "ok";
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <span className="text-[22px] font-semibold tabular-nums text-ink">{money(spent, currency)}<span className="ml-1 text-[14px] font-normal text-ink-muted">/ {money(cap, currency)}</span></span>
        <span className={cn("text-[13px] font-medium", state === "stop" ? "text-shu" : state === "warn" ? "text-yamabuki-ink" : "text-ink-muted")}>
          {state === "stop" ? "Đã dừng gửi yêu cầu" : `${Math.round(ratio * 100)}% hạn mức`}
        </span>
      </div>
      <div className="relative h-2 rounded-full bg-sunken" role="meter" aria-valuemin={0} aria-valuemax={cap} aria-valuenow={spent} aria-label="Chi phí tháng này">
        <div className={cn("h-2 rounded-full", state === "stop" ? "bg-shu" : state === "warn" ? "bg-yamabuki" : "bg-ai")} style={{ width: `${ratio * 100}%` }} />
        <div className="absolute -top-1 h-4 w-0.5 rounded-full bg-ink-muted" style={{ left: `${warnAt * 100}%` }} aria-hidden="true" />
      </div>
      <div className="relative h-4 text-[11px] text-ink-muted">
        <span className="absolute -translate-x-1/2" style={{ left: `${warnAt * 100}%` }}>Cảnh báo {Math.round(warnAt * 100)}%</span>
      </div>
    </div>
  );
}

/* ---------- HotkeyRecorder ---------- */
export interface HotkeyRecorderProps { keys: string[]; recording?: boolean; error?: string; disabled?: boolean; onRecord?: () => void; onKeyDown?: React.KeyboardEventHandler; onBlur?: () => void }
export function HotkeyRecorder({ keys, recording, error, disabled, onRecord, onKeyDown, onBlur }: HotkeyRecorderProps) {
  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={onRecord}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        disabled={disabled}
        aria-label={recording ? "Đang ghi tổ hợp phím" : `Đổi phím tắt, hiện tại ${keys.join("+")}`}
        className={cn(
          "flex h-8 min-w-[132px] items-center justify-center gap-1 rounded-md border px-2 text-[12px] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus disabled:opacity-50",
          recording ? "border-ai bg-ai-soft text-ai-text" : error ? "border-shu bg-surface" : "border-line bg-surface hover:bg-sunken"
        )}
      >
        {recording ? "Nhấn tổ hợp phím mới…" : keys.map((k) => <Kbd key={k}>{k}</Kbd>)}
      </button>
      {error && <p className="max-w-[260px] text-right text-[12px] text-shu">{error}</p>}
    </div>
  );
}

/* ---------- Callout: one inline note inside a settings section ---------- */
export function Callout({ tone = "neutral", glyph, children }: { tone?: "neutral" | "warning" | "danger"; glyph: string; children: React.ReactNode }) {
  const t = { neutral: "bg-sunken text-ink-muted", warning: "bg-yamabuki-soft text-yamabuki-ink", danger: "bg-shu-soft text-shu" }[tone];
  return (
    <div className="flex gap-3 rounded-md bg-sunken p-3">
      <span lang="ja" aria-hidden="true" className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-sm font-jp text-[14px] font-bold", t, tone === "neutral" && "bg-surface")}>{glyph}</span>
      <div className="text-[13px] leading-5 text-ink">{children}</div>
    </div>
  );
}
