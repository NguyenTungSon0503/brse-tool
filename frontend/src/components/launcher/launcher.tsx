import * as React from "react";
import { cn } from "@/lib/utils";
import { Highlight, KeyHint, LangPair, type Lang } from "@/components/common";
import { Badge } from "@/components/ui/badge";
import { Kbd } from "@/components/ui/kbd";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Entry, Field } from "@/lib/search";

/* ---------- ToneSwitch: politeness as indigo dye depth ---------- */
export type Tone = "sonkei" | "teinei" | "casual";
export const TONES: { id: Tone; key: string; ja: string; vi: string; swatch: string }[] = [
  { id: "sonkei", key: "1", ja: "尊敬・謙譲", vi: "Khách hàng", swatch: "bg-tone-sonkei" },
  { id: "teinei", key: "2", ja: "丁寧", vi: "PM, kỹ sư phía Nhật", swatch: "bg-tone-teinei" },
  { id: "casual", key: "3", ja: "カジュアル", vi: "Đồng nghiệp", swatch: "bg-tone-casual" },
];
export interface ToneSwitchProps { value: Tone; onChange?: (t: Tone) => void; compact?: boolean; className?: string }
export function ToneSwitch({ value, onChange, compact, className }: ToneSwitchProps) {
  return (
    <RadioGroup value={value} onValueChange={(v) => onChange?.(v as Tone)} orientation="horizontal" aria-label="Văn phong" className={cn("inline-flex gap-0 rounded-md bg-sunken p-0.5", className)}>
      {TONES.map((t) => {
        const on = t.id === value;
        return (
          <RadioGroupItem key={t.id} value={t.id} className={cn("flex items-center gap-2 rounded-sm px-2.5 py-1.5 text-left transition-colors", on ? "bg-surface shadow-raise" : "hover:bg-paper")}>
            <span className={cn("h-6 w-1.5 rounded-full", t.swatch, !on && "opacity-40")} aria-hidden="true" />
            <span className="flex flex-col">
              <span lang="ja" className={cn("font-jp text-[13px] leading-4", on ? "font-semibold text-ink" : "text-ink-muted")}>{t.ja}</span>
              {!compact && <span className="text-[11px] leading-4 text-ink-muted">{t.vi}</span>}
            </span>
            <Kbd className="ml-1">{t.key}</Kbd>
          </RadioGroupItem>
        );
      })}
    </RadioGroup>
  );
}

/* ---------- CommandItem ---------- */
export interface CommandItemProps {
  title: string;
  subtitle?: string;
  glyph: string;
  keys?: string[];
  selected?: boolean;
  onSelect?: () => void;
}
export function CommandItem({ title, subtitle, glyph, keys, selected, onSelect }: CommandItemProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      onClick={onSelect}
      className={cn("flex cursor-default items-center gap-3 rounded-md px-3 py-2", selected ? "bg-ai-soft" : "hover:bg-sunken")}
    >
      <span lang="ja" className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-sm font-jp text-[15px] font-semibold", selected ? "bg-ai text-ai-ink" : "bg-sunken text-ink")}>{glyph}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-medium text-ink">{title}</span>
        {subtitle && <span className="block truncate text-[12px] text-ink-muted">{subtitle}</span>}
      </span>
      {keys && <span className="flex gap-0.5">{keys.map((k) => <Kbd key={k}>{k}</Kbd>)}</span>}
    </div>
  );
}

export function CommandGroup({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={heading} className="px-2 py-1.5">
      <div className="px-3 pb-1 pt-1 text-[12px] font-medium text-ink-muted">{heading}</div>
      {children}
    </div>
  );
}

/* ---------- ResultPane: one translation, streaming ---------- */
export interface ResultPaneProps {
  from: Lang;
  to: Lang;
  source: string;
  output: string;
  streaming?: boolean;
  /** Glossary terms applied, shown as "JA = VI". */
  terms?: string[];
  className?: string;
}
export function ResultPane({ from, to, source, output, streaming, terms = [], className }: ResultPaneProps) {
  return (
    <section className={cn("flex flex-col gap-3 px-5 py-4", className)} aria-live="polite" aria-busy={streaming}>
      <div className="flex items-center gap-2">
        <LangPair from={from} to={to} />
        {streaming ? <Badge tone="ai">Đang dịch</Badge> : <Badge tone="success">Xong</Badge>}
        <span className="ml-auto text-[12px] text-ink-muted">{source.length} / 4.000 ký tự</span>
      </div>
      <p lang={from === "JA" ? "ja" : undefined} className={cn("line-clamp-2 border-l-2 border-line pl-3 text-[13px] text-ink-muted", from === "JA" && "font-jp")}>{source}</p>
      <p lang={to === "JA" ? "ja" : "vi"} className={cn("whitespace-pre-wrap text-[16px] leading-7 text-ink", to === "JA" && "font-jp leading-8")}>
        {output}
        {streaming && <span className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] animate-caret bg-ai" aria-hidden="true" />}
      </p>
      {terms.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12px] text-ink-muted">Theo glossary:</span>
          {terms.map((t) => <Badge key={t} tone="ai"><span lang="ja" className="font-jp">{t}</span></Badge>)}
        </div>
      )}
    </section>
  );
}

/* ---------- RewriteOption: one JA variant + VI back-translation ---------- */
export interface RewriteOptionProps { label: string; ja: string; back: string; selected?: boolean; onSelect?: () => void }
export function RewriteOption({ label, ja, back, selected, onSelect }: RewriteOptionProps) {
  return (
    <div
      role="option"
      aria-selected={selected}
      onClick={onSelect}
      className={cn("cursor-default rounded-lg border px-4 py-3 transition-colors", selected ? "border-ai bg-surface" : "border-transparent bg-sunken hover:border-line")}
    >
      <div className="mb-1 text-[12px] font-medium text-ink-muted">{label}</div>
      <p lang="ja" className="whitespace-pre-wrap font-jp text-[15px] leading-7 text-ink">{ja}</p>
      <p className="mt-2 flex gap-2 text-[13px] leading-5 text-ink-muted">
        <span className="shrink-0 font-semibold text-ink-muted">VI</span>
        <span>{back}</span>
      </p>
    </div>
  );
}

/* ---------- DictRow: one fuzzy-search hit ---------- */
export interface DictRowProps { entry: Entry; field?: Field; indices?: number[]; selected?: boolean; onSelect?: () => void }
export function DictRow({ entry, field, indices = [], selected, onSelect }: DictRowProps) {
  const hl = (f: Field) => (f === field ? indices : []);
  return (
    <div
      role="option"
      aria-selected={selected}
      onClick={onSelect}
      className={cn("grid cursor-default grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1fr)_9rem] items-center gap-3 rounded-md px-3 py-2", selected ? "bg-ai-soft" : "hover:bg-sunken")}
    >
      <span className="min-w-0">
        <Highlight lang="ja" text={entry.ja} indices={hl("ja")} className="block truncate font-jp text-[15px] font-medium text-ink" />
        {entry.reading && <Highlight text={entry.reading} indices={hl("reading")} className="block truncate font-jp text-[11px] text-ink-muted" />}
      </span>
      <Highlight text={entry.vi} indices={hl("vi")} className="truncate text-[14px] text-ink" />
      <span className="min-w-0">
        <Highlight text={entry.en} indices={hl("en")} className="block truncate text-[13px] text-ink-muted" />
        {entry.note && <Highlight text={entry.note} indices={hl("note")} className="block truncate text-[11px] text-ink-faint" />}
      </span>
      <span className="flex items-center justify-end gap-1">
        {entry.keep && <Badge tone="warning" title="Không dịch">Giữ nguyên</Badge>}
        <Badge tone={entry.project ? "ai" : "neutral"}>{entry.project ?? "Chung"}</Badge>
      </span>
    </div>
  );
}

/* ---------- StatusBar ---------- */
export interface StatusBarProps { project: string; tone?: Tone; hints: { keys: string[]; label: string }[]; className?: string }
export function StatusBar({ project, tone, hints, className }: StatusBarProps) {
  const t = TONES.find((x) => x.id === tone);
  return (
    <footer className={cn("flex h-10 items-center gap-4 border-t border-line bg-sunken px-4 text-[12px] text-ink-muted", className)}>
      <span className="flex items-center gap-1.5 font-medium text-ink">
        <span className="h-2 w-2 rounded-full bg-wakatake" aria-hidden="true" />
        {project}
      </span>
      {t && (
        <span className="flex items-center gap-1.5">
          <span className={cn("h-3 w-1 rounded-full", t.swatch)} aria-hidden="true" />
          <span lang="ja" className="font-jp">{t.ja}</span>
        </span>
      )}
      <span className="ml-auto flex items-center gap-3">
        {hints.map((h) => <KeyHint key={h.label} keys={h.keys} label={h.label} />)}
      </span>
    </footer>
  );
}

/* ---------- StateNotice: empty, error and limit states ---------- */
export type NoticeKind = "clipboard-empty" | "not-text" | "offline" | "quota" | "too-long" | "api-error" | "no-match";
const NOTICE_TONE: Record<NoticeKind, string> = {
  "clipboard-empty": "bg-sunken text-ink-muted",
  "not-text": "bg-sunken text-ink-muted",
  "no-match": "bg-sunken text-ink-muted",
  offline: "bg-yamabuki-soft text-yamabuki-ink",
  "too-long": "bg-yamabuki-soft text-yamabuki-ink",
  quota: "bg-shu-soft text-shu",
  "api-error": "bg-shu-soft text-shu",
};
const NOTICE_GLYPH: Record<NoticeKind, string> = {
  "clipboard-empty": "空", "not-text": "画", "no-match": "無", offline: "断", "too-long": "長", quota: "限", "api-error": "誤",
};
export interface StateNoticeProps { kind: NoticeKind; title: string; body: string; actions?: { keys: string[]; label: string }[] }
export function StateNotice({ kind, title, body, actions = [] }: StateNoticeProps) {
  return (
    <div role={kind === "quota" || kind === "api-error" ? "alert" : "status"} className="flex gap-4 px-5 py-5">
      <span lang="ja" aria-hidden="true" className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-md font-jp text-[18px] font-bold", NOTICE_TONE[kind])}>{NOTICE_GLYPH[kind]}</span>
      <div className="min-w-0">
        <p className="text-[15px] font-semibold text-ink">{title}</p>
        <p className="mt-0.5 max-w-[56ch] text-[13px] leading-5 text-ink-muted">{body}</p>
        {actions.length > 0 && <div className="mt-3 flex flex-wrap gap-4">{actions.map((a) => <KeyHint key={a.label} keys={a.keys} label={a.label} className="text-ink" />)}</div>}
      </div>
    </div>
  );
}

/* ---------- Launcher: the 720px window shell ---------- */
export interface LauncherProps {
  input: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}
export function Launcher({ input, footer, children, className }: LauncherProps) {
  return (
    <div className={cn("flex w-full max-w-[720px] flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-window", className)}>
      <div className="flex items-center border-b border-line">{input}</div>
      <div className="max-h-[420px] min-h-[200px] overflow-y-auto">{children}</div>
      {footer}
    </div>
  );
}
