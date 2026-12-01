import * as React from "react";
import { Kbd } from "@/components/ui/kbd";
import { cn } from "@/lib/utils";

/** A shortcut hint: keys + what they do. */
export function KeyHint({ keys, label, className }: { keys: string[]; label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-[12px] text-ink-muted", className)}>
      <span className="inline-flex gap-0.5">{keys.map((k) => <Kbd key={k}>{k}</Kbd>)}</span>
      {label}
    </span>
  );
}

/* ---------- LangPair ---------- */
export type Lang = "JA" | "VI" | "EN";
export function LangPair({ from, to, className }: { from: Lang; to: Lang; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-sm border px-1.5 py-0.5 text-[12px] font-semibold text-ink", className)} aria-label={`Dịch từ ${from} sang ${to}`}>
      <span className="text-ink-muted">{from}</span>
      <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true" className="text-ink-faint"><path d="M1 5h11M8.5 1.5 12 5l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <span>{to}</span>
    </span>
  );
}

/* ---------- Highlight: bold the matched characters ---------- */
export function Highlight({ text, indices = [], className, lang }: { text: string; indices?: number[]; className?: string; lang?: string }) {
  if (!indices.length) return <span lang={lang} className={className}>{text}</span>;
  const set = new Set(indices);
  const parts: React.ReactNode[] = [];
  let buf = "", on = false;
  Array.from(text).forEach((c, i) => {
    const m = set.has(i);
    if (m !== on && buf) { parts.push(on ? <mark key={i} className="rounded-[2px] bg-yamabuki-soft font-semibold text-ink">{buf}</mark> : buf); buf = ""; }
    on = m; buf += c;
  });
  if (buf) parts.push(on ? <mark key="end" className="rounded-[2px] bg-yamabuki-soft font-semibold text-ink">{buf}</mark> : buf);
  return <span lang={lang} className={className}>{parts}</span>;
}
