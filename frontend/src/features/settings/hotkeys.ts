import * as React from "react";

export type HotkeyId = "open" | "t" | "r" | "d" | "k";

export const HOTKEY_ROWS: { id: HotkeyId; label: string; desc: string; soon?: boolean }[] = [
  { id: "open", label: "Mở launcher", desc: "Ô nhập có sẵn nội dung clipboard." },
  { id: "t", label: "Dịch clipboard", desc: "Bỏ qua bước chọn lệnh." },
  { id: "r", label: "Viết lại", desc: "Theo bối cảnh dùng gần nhất." },
  { id: "d", label: "Tra từ điển", desc: "Có sẵn từ trong clipboard nếu là một từ ngắn." },
  { id: "k", label: "Kiểm tra trước khi gửi", desc: "Có ở bản v0.2.", soon: true },
];

export const DEFAULT_HOTKEYS: Record<HotkeyId, string[]> = {
  open: ["Alt", "Space"],
  t: ["Alt", "T"],
  r: ["Alt", "R"],
  d: ["Alt", "D"],
  k: ["Alt", "K"],
};

const SYSTEM: Record<string, string> = { C: "copy", V: "dán", X: "cắt", A: "chọn tất cả", Z: "hoàn tác" };
const MODIFIERS = ["Control", "Shift", "Alt", "Meta", "AltGraph"];

type KeyInput = Pick<KeyboardEvent, "key" | "code" | "ctrlKey" | "altKey" | "shiftKey" | "metaKey">;

/** Tên tổ hợp phím theo kiểu Windows. Trả về null khi mới chỉ giữ phím bổ trợ. */
export function chordOf(e: KeyInput): string[] | null {
  if (MODIFIERS.includes(e.key)) return null;
  // e.code giữ nguyên chữ cái kể cả khi Option trên macOS đổi e.key.
  const main = /^(Key|Digit)/.test(e.code) ? e.code.replace(/^(Key|Digit)/, "") : e.code === "Space" ? "Space" : e.key;
  return [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Meta", main].filter((k): k is string => !!k);
}

/** Lý do không dùng được tổ hợp, hoặc chuỗi rỗng nếu hợp lệ. */
export function chordError(id: HotkeyId, chord: string[], current: Record<HotkeyId, string[]>): string {
  const name = chord.join("+");
  const main = chord[chord.length - 1];
  if (!chord.some((k) => k === "Ctrl" || k === "Alt" || k === "Meta")) return "Phím tắt toàn cục cần Ctrl hoặc Alt. Chọn tổ hợp khác.";
  if (chord.length === 2 && (chord[0] === "Ctrl" || chord[0] === "Meta") && SYSTEM[main]) return `${name} là phím ${SYSTEM[main]} của hệ thống. Chọn tổ hợp khác.`;
  const taken = HOTKEY_ROWS.find((r) => r.id !== id && current[r.id].join("+") === name);
  return taken ? `${name} đang dùng cho “${taken.label}”. Chọn tổ hợp khác.` : "";
}

export function useHotkeys() {
  const [keys, setKeys] = React.useState(DEFAULT_HOTKEYS);
  const [recording, setRecording] = React.useState<HotkeyId | null>(null);
  const [error, setError] = React.useState<{ id: HotkeyId; message: string } | null>(null);

  const stop = () => setRecording(null);
  return {
    keys,
    recording,
    error,
    stop,
    toggle: (id: HotkeyId) => { setError(null); setRecording((v) => (v === id ? null : id)); },
    reset: () => { setKeys(DEFAULT_HOTKEYS); setError(null); stop(); },
    capture: (id: HotkeyId, e: React.KeyboardEvent) => {
      if (recording !== id) return;
      if (e.key === "Tab") { stop(); return; }
      e.preventDefault();
      if (e.key === "Escape") { stop(); return; }
      const chord = chordOf(e);
      if (!chord) return;
      const message = chordError(id, chord, keys);
      if (message) setError({ id, message });
      else { setKeys({ ...keys, [id]: chord }); setError(null); }
      stop();
    },
  };
}
