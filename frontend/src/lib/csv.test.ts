import { describe, expect, it } from "vitest";
import { guessColumn, mergeEntries, parseCsv, rowStatuses, rowToEntry, toCsv } from "./csv";

describe("CSV glossary", () => {
  it("tự nhận cột tiếng Nhật, Việt, Anh", () => {
    expect(["用語", "読み", "Tiếng Việt", "English", "備考", "Tiếng Anh", "メモ", "Review"].map(guessColumn)).toEqual(
      ["ja", "reading", "vi", "en", "note", "en", "note", "skip"],
    );
  });
  it("phân loại Mới / Trùng / Thiếu JA / lặp trong file", () => {
    const existing = [{ id: "1", ja: "ログイン", vi: "", en: "", project: "P" }];
    expect(rowStatuses([["ﾛｸﾞｲﾝ"], ["決済"], [""], ["決済"]], 0, existing)).toEqual(["dup", "new", "error", "repeat"]);
  });
  it("export rồi import lại giữ nguyên dữ liệu", () => {
    const entry = { id: "a", ja: "仕様書", reading: "しようしょ", vi: "đặc tả, spec", en: "spec", note: "dòng 1\ndòng 2", keep: true, project: "P" };
    const { headers, rows } = parseCsv(toCsv([entry]), "x.csv");
    expect(rowToEntry(rows[0], headers.map(guessColumn), "a", "P")).toEqual(entry);
  });
  it("ghi đè theo JA, giữ id cũ", () => {
    const old = { id: "1", ja: "決済", vi: "cũ", en: "", project: "P" };
    expect(mergeEntries([old], [{ ...old, id: "9", vi: "mới" }])).toEqual([{ ...old, vi: "mới" }]);
  });
  it("báo lỗi khi file không phải UTF-8 hoặc rỗng", () => {
    expect(() => parseCsv("JA\n" + String.fromCodePoint(0xfffd), "x.csv")).toThrow("UTF-8");
    expect(() => parseCsv("JA\n", "x.csv")).toThrow("dòng dữ liệu");
  });
});
