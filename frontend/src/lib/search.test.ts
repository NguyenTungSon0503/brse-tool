import { describe, expect, it } from "vitest";
import { SAMPLE_GLOSSARY } from "@/data/mock";
import { matchField, norm, romajiToKana, search } from "./search";

const find = (q: string) => search(SAMPLE_GLOSSARY, q);

describe("F-14: tiêu chí chấp nhận trong PRD", () => {
  it("gõ không dấu vẫn ra mục tiếng Việt", () => {
    expect(find("dang nhap").map((h) => h.entry.ja)).toContain("ログイン");
  });
  it.each(["shiyousho", "しようしょ"])("%s tìm thấy 仕様書 qua cách đọc", (q) => {
    expect(find(q)[0]?.entry.ja).toBe("仕様書");
  });
  it("sai chính tả loign vẫn ra login", () => {
    expect(find("loign").map((h) => h.entry.en)).toContain("login");
  });
  it("mục dự án đứng trên mục dùng chung", () => {
    const hits = find("ログイン").filter((h) => h.entry.ja === "ログイン");
    expect(hits.map((h) => !!h.entry.project)).toEqual([true, false]);
  });
  it("phạm vi lọc đúng nguồn", () => {
    expect(search(SAMPLE_GLOSSARY, "ログイン", "common").every((h) => !h.entry.project)).toBe(true);
    expect(search(SAMPLE_GLOSSARY, "ログイン", "project").every((h) => !!h.entry.project)).toBe(true);
  });
  it("tối đa 20 dòng", () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ id: String(i), ja: "テスト" + i, vi: "", en: "" }));
    expect(search(many, "テスト")).toHaveLength(20);
  });
});

describe("chuẩn hoá", () => {
  it("giữ dakuten", () => {
    expect(norm("が")).toBe("が");
    expect(matchField("かいしゅう", "がいしゅう").score).toBeLessThan(4);
  });
  it("gộp katakana half-width, full-width và hiragana", () => {
    expect(norm("ﾛｸﾞｲﾝ")).toBe("ろぐいん");
    expect(norm("ログイン")).toBe("ろぐいん");
    expect(norm("ＬＯＧＩＮ")).toBe("login");
  });
  it("bỏ dấu tiếng Việt cả ở dạng tổ hợp", () => {
    expect(norm("Đăng nhập")).toBe("dang nhap");
    expect(norm("Đăng nhập".normalize("NFD"))).toBe("dang nhap");
  });
  it("chỉ số tô đậm trỏ đúng ký tự gốc", () => {
    expect(matchField("ﾛｸﾞｲﾝ", "ぐ").indices).toEqual([1, 2]);
  });
  it("romaji sang kana", () => {
    expect(romajiToKana("ketsugou")).toBe("けつごう");
    expect(romajiToKana("loign")).toBeNull();
  });
});
