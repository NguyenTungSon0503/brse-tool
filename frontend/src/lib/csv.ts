import Papa from "papaparse";
import { norm, type Entry } from "./search";

export type CsvData = { fileName: string; headers: string[]; rows: string[][] };
export type CsvField = "ja" | "reading" | "vi" | "en" | "note" | "keep" | "skip";

/** Đoán cột từ tên tiếng Nhật, Việt hoặc Anh. So sánh trên chuỗi đã chuẩn hoá. */
export function guessColumn(header: string): CsvField {
  const n = norm(header.trim());
  const has = (...words: string[]) => words.some((w) => n.includes(norm(w)));
  const is = (...words: string[]) => words.some((w) => n === norm(w));
  if (has("読み", "よみ", "reading", "cach doc", "kana")) return "reading";
  if (has("khong dich", "翻訳しない") || is("keep", "no_translate")) return "keep";
  if (has("note", "ghi chu", "備考", "メモ")) return "note";
  if (is("ja", "jp") || has("日本語", "用語", "thuat ngu ja", "japanese", "tieng nhat")) return "ja";
  if (is("vi", "vn") || has("tieng viet", "vietnamese", "ベトナム")) return "vi";
  if (is("en") || has("english", "tieng anh", "英語")) return "en";
  return "skip";
}

/** Ký tự thay thế xuất hiện khi trình duyệt đọc file không phải UTF-8. */
const REPLACEMENT = String.fromCodePoint(0xfffd);

export function parseCsv(text: string, fileName: string): CsvData {
  if (text.includes(REPLACEMENT)) throw new Error("File không phải UTF-8. Trong Excel, lưu lại dạng “CSV UTF-8” rồi chọn lại.");
  const { data } = Papa.parse<string[]>(text, { skipEmptyLines: "greedy" });
  const [headers, ...rows] = data;
  if (!headers || !rows.length) throw new Error("File không có dòng dữ liệu nào dưới hàng tên cột.");
  return { fileName, headers, rows };
}

export function toCsv(entries: Entry[]): string {
  return Papa.unparse(
    {
      fields: ["JA", "Cách đọc", "Tiếng Việt", "Tiếng Anh", "Ghi chú", "Không dịch"],
      data: entries.map((e) => [e.ja, e.reading ?? "", e.vi, e.en, e.note ?? "", e.keep ? "1" : ""]),
    },
    { escapeFormulae: true },
  );
}

export type RowStatus = "new" | "dup" | "error" | "repeat";

/** Trạng thái từng dòng so với các mục đang có ở nơi sẽ nhập. */
export function rowStatuses(rows: string[][], jaColumn: number, existing: Entry[]): RowStatus[] {
  const stored = new Set(existing.map((e) => norm(e.ja)));
  const seen = new Set<string>();
  return rows.map((r) => {
    const key = norm((jaColumn >= 0 ? (r[jaColumn] ?? "") : "").trim());
    if (!key) return "error";
    if (seen.has(key)) return "repeat";
    seen.add(key);
    return stored.has(key) ? "dup" : "new";
  });
}

export function rowToEntry(row: string[], map: CsvField[], id: string, project: string): Entry {
  const get = (f: CsvField) => (map.includes(f) ? (row[map.indexOf(f)] ?? "").trim() : "");
  return {
    id,
    project,
    ja: get("ja"),
    reading: get("reading"),
    vi: get("vi"),
    en: get("en"),
    note: get("note"),
    keep: /^(1|true|x|yes|có|○|✓)$/i.test(get("keep")),
  };
}

/** Ghép các mục import vào glossary: trùng JA trong cùng dự án thì thay, còn lại thêm mới. */
export function mergeEntries(all: Entry[], incoming: Entry[]): Entry[] {
  const key = (e: Entry) => JSON.stringify([e.project ?? "", norm(e.ja)]);
  const next = new Map(incoming.map((e) => [key(e), e]));
  const merged = all.map((e) => {
    const k = key(e);
    const found = next.get(k);
    if (!found) return e;
    next.delete(k);
    return { ...found, id: e.id };
  });
  return [...next.values(), ...merged];
}
