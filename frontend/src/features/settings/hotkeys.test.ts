import { describe, expect, it } from "vitest";
import { chordError, chordOf, DEFAULT_HOTKEYS } from "./hotkeys";

const press = (key: string, code: string, mods: Partial<Record<"ctrlKey" | "altKey" | "shiftKey" | "metaKey", boolean>> = {}) =>
  chordOf({ key, code, ctrlKey: false, altKey: false, shiftKey: false, metaKey: false, ...mods });

describe("ghi phím tắt", () => {
  it("đọc đúng chữ cái khi Option đổi e.key", () => {
    expect(press("†", "KeyT", { altKey: true })).toEqual(["Alt", "T"]);
  });
  it("chờ khi mới giữ phím bổ trợ", () => {
    expect(press("Control", "ControlLeft", { ctrlKey: true })).toBeNull();
  });
  it("chặn phím hệ thống, phím trùng và phím không có Ctrl/Alt", () => {
    expect(chordError("t", ["Ctrl", "C"], DEFAULT_HOTKEYS)).toContain("copy của hệ thống");
    expect(chordError("t", ["Alt", "R"], DEFAULT_HOTKEYS)).toContain("Viết lại");
    expect(chordError("t", ["Shift", "T"], DEFAULT_HOTKEYS)).not.toBe("");
    expect(chordError("t", ["Ctrl", "Shift", "C"], DEFAULT_HOTKEYS)).toBe("");
  });
});
