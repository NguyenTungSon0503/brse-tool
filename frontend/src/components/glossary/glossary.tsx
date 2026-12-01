import * as React from "react";
import { KeyHint } from "@/components/common";
import { Callout, Field } from "@/components/forms";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { NativeSelect } from "@/components/ui/native-select";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { guessColumn, rowStatuses, rowToEntry, type CsvData, type CsvField, type RowStatus } from "@/lib/csv";
import { norm, type Entry } from "@/lib/search";
import { cn } from "@/lib/utils";

const PROJECT_LIMIT = 2000;
const COMMON_LIMIT = 5000;

const isKana = (s: string) => /^[぀-ヿー・\s]+$/.test(s);
const toHira = (s: string) => Array.from(s, (c) => { const n = c.charCodeAt(0); return n >= 0x30a1 && n <= 0x30f6 ? String.fromCharCode(n - 0x60) : c; }).join("");

/* ---------- GlossaryForm: add or edit one entry ---------- */
export type GlossaryScope = "project" | "common";
export interface GlossaryFormProps {
  /** Prefill: the dictionary query, or the entry being edited. */
  initial?: Partial<Entry>;
  mode?: "add" | "edit";
  project: string;
  /** Entries already stored, for duplicate warnings. */
  existing?: Entry[];
  /** Project and shared counts against the 2.000 / 5.000 limits. */
  counts?: { project: number; common: number };
  /** Inside the launcher: single column, no scope note. */
  compact?: boolean;
  onSave?: (entry: Entry, scope: GlossaryScope) => void;
  onCancel?: () => void;
  onDelete?: () => void;
}
export function GlossaryForm({ initial = {}, mode = "add", project, existing = [], counts = { project: 0, common: 0 }, compact, onSave, onCancel, onDelete }: GlossaryFormProps) {
  const [e, setE] = React.useState<Entry>({ id: initial.id ?? "new", ja: initial.ja ?? "", reading: initial.reading ?? "", vi: initial.vi ?? "", en: initial.en ?? "", note: initial.note ?? "", keep: !!initial.keep, project: initial.project });
  const [scope, setScope] = React.useState<GlossaryScope>(initial.project || mode === "add" ? "project" : "common");
  const [tried, setTried] = React.useState(false);
  const set = (k: keyof Entry) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setE({ ...e, [k]: ev.target.value });

  const readingHint = !e.reading && e.ja && isKana(e.ja) ? toHira(e.ja) : "";
  const dupSame = existing.find((x) => x.id !== e.id && norm(x.ja) === norm(e.ja) && !!x.project === (scope === "project"));
  const dupOther = existing.find((x) => x.id !== e.id && norm(x.ja) === norm(e.ja) && !!x.project !== (scope === "project"));
  const errors = {
    ja: !e.ja.trim() ? "Cần có thuật ngữ JA." : dupSame ? `“${dupSame.ja}” đã có trong ${scope === "project" ? project : "từ điển dùng chung"}. Sửa mục đó thay vì thêm mới.` : "",
    vi: !e.keep && !e.vi.trim() ? "Cần có nghĩa tiếng Việt, hoặc bật “Không dịch”." : "",
  };
  // Sửa một mục đang nằm sẵn ở nơi đó không làm tăng số mục.
  const staysPut = mode === "edit" && !!initial.project === (scope === "project");
  const full = !staysPut && (scope === "project" ? counts.project >= PROJECT_LIMIT : counts.common >= COMMON_LIMIT);
  const valid = !errors.ja && !errors.vi && !full;
  const save = () => { setTried(true); if (valid) onSave?.({ ...e, reading: e.reading || readingHint, project: scope === "project" ? project : undefined }, scope); };
  const onKey = (ev: React.KeyboardEvent) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") { ev.preventDefault(); save(); }
    if (ev.key === "Escape") { ev.preventDefault(); onCancel?.(); }
  };

  return (
    <form onSubmit={(ev) => { ev.preventDefault(); save(); }} onKeyDown={onKey} className={cn("flex flex-col gap-4", compact ? "px-5 py-4" : "p-6")} aria-label={mode === "add" ? "Thêm mục glossary" : "Sửa mục glossary"}>
      <div className={cn("grid gap-4", compact ? "grid-cols-2" : "grid-cols-2")}>
        <Field label="Thuật ngữ JA" htmlFor="g-ja" error={tried || dupSame ? errors.ja : ""}>
          <Input id="g-ja" lang="ja" className="font-jp" value={e.ja} onChange={set("ja")} aria-invalid={!!(tried || dupSame) && !!errors.ja} placeholder="例：結合テスト" autoFocus />
        </Field>
        <Field label="Cách đọc" optional htmlFor="g-reading" hint={readingHint ? <>Gợi ý: <span lang="ja" className="font-jp">{readingHint}</span>, dùng khi tra bằng romaji</> : "Kana, để tra bằng romaji như “ketsugou”"}>
          <Input id="g-reading" lang="ja" className="font-jp" value={e.reading} onChange={set("reading")} placeholder={readingHint || "けつごうてすと"} />
        </Field>
        <Field label="Tiếng Việt" htmlFor="g-vi" error={tried ? errors.vi : ""}>
          <Input id="g-vi" value={e.vi} onChange={set("vi")} aria-invalid={tried && !!errors.vi} placeholder="Ví dụ: Kiểm thử tích hợp" disabled={e.keep} />
        </Field>
        <Field label="Tiếng Anh" optional htmlFor="g-en">
          <Input id="g-en" value={e.en} onChange={set("en")} placeholder="Ví dụ: Integration test" disabled={e.keep} />
        </Field>
      </div>
      {!compact && (
        <Field label="Ghi chú" optional htmlFor="g-note" hint="Ghi chú cũng được tìm kiếm và được gửi kèm cho model khi thuật ngữ xuất hiện.">
          <Textarea id="g-note" value={e.note} onChange={set("note")} placeholder="Dự án gọi tắt là IT, không dùng “test kết hợp”" />
        </Field>
      )}
      <div className="flex items-start gap-3 rounded-md bg-sunken p-3">
        <Switch id="g-keep" checked={!!e.keep} onCheckedChange={(v) => setE({ ...e, keep: v })} aria-label="Không dịch" />
        <label htmlFor="g-keep" className="text-[13px] leading-5">
          <span className="font-medium text-ink">Không dịch</span>
          <span className="block text-ink-muted">Giữ nguyên trong mọi bản dịch, ví dụ tên sản phẩm “Hanami Pay”.</span>
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-[13px] text-ink-muted">Lưu vào</span>
        <Segmented label="Lưu vào" value={scope} onChange={setScope} options={[{ value: "project", label: project }, { value: "common", label: "Dùng chung" }]} />
        <span className="text-[12px] text-ink-muted">
          {scope === "project" ? `${counts.project.toLocaleString("vi-VN")} / 2.000 mục` : `${counts.common.toLocaleString("vi-VN")} / 5.000 mục`}
        </span>
      </div>
      {full && <Callout tone="danger" glyph="満">{scope === "project" ? project : "Từ điển dùng chung"} đã đủ {scope === "project" ? "2.000" : "5.000"} mục. Xoá bớt mục cũ hoặc lưu vào nơi khác.</Callout>}
      {!full && dupOther && !dupSame && (
        <Callout glyph="重">
          <span lang="ja" className="font-jp">{dupOther.ja}</span> đã có trong {dupOther.project ? dupOther.project : "từ điển dùng chung"} với nghĩa “{dupOther.vi}”.
          {scope === "project" ? " Mục dự án sẽ được ưu tiên khi dịch và khi tra." : " Mục dự án vẫn được ưu tiên hơn mục này."}
        </Callout>
      )}
      <div className={cn("sticky bottom-0 flex items-center gap-2 border-t border-line bg-surface py-4", compact ? "-mx-5 -mb-4 px-5" : "-mx-6 -mb-6 px-6")}>
        {mode === "edit" && onDelete && <Button type="button" variant="ghost" className="text-shu hover:text-shu" onClick={onDelete}>Xoá mục</Button>}
        <span className="ml-auto flex items-center gap-3">
          <KeyHint keys={["Esc"]} label="Huỷ" />
          <Button type="submit" variant="primary" disabled={tried && !valid}>
            {mode === "add" ? "Thêm mục" : "Lưu thay đổi"}
            <span className="ml-1 inline-flex gap-0.5 opacity-80"><Kbd className="border-transparent bg-ai-hover text-ai-ink">Ctrl</Kbd><Kbd className="border-transparent bg-ai-hover text-ai-ink">Enter</Kbd></span>
          </Button>
        </span>
      </div>
    </form>
  );
}

/* ---------- GlossaryTable ---------- */
export interface GlossaryTableProps { entries: Entry[]; selectedId?: string; onSelect?: (e: Entry) => void; emptyText?: string }
export function GlossaryTable({ entries, selectedId, onSelect, emptyText = "Chưa có mục nào." }: GlossaryTableProps) {
  if (!entries.length) return <p className="px-6 py-10 text-center text-[13px] text-ink-muted">{emptyText}</p>;
  return (
    <Table className="min-w-[560px] table-fixed">
      <TableHeader>
        <TableRow>
          <TableHead className="w-[28%] pl-6">JA</TableHead>
          <TableHead className="w-[28%]">Tiếng Việt</TableHead>
          <TableHead>Tiếng Anh</TableHead>
          <TableHead className="w-24 pr-6"><span className="sr-only">Cờ</span></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {entries.map((e) => (
          <TableRow
            key={e.id}
            tabIndex={0}
            aria-selected={e.id === selectedId}
            onClick={() => onSelect?.(e)}
            onKeyDown={(ev) => ev.key === "Enter" && onSelect?.(e)}
            className={cn("cursor-default align-top focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", e.id === selectedId ? "bg-ai-soft" : "hover:bg-sunken")}
          >
            <TableCell className="pl-6">
              <span lang="ja" className="block truncate font-jp text-[14px] font-medium text-ink">{e.ja}</span>
              {e.reading && <span lang="ja" className="block truncate font-jp text-[11px] text-ink-muted">{e.reading}</span>}
            </TableCell>
            <TableCell className="truncate text-ink">{e.keep ? <span className="text-ink-muted">giữ nguyên</span> : e.vi}</TableCell>
            <TableCell className="text-ink-muted">
              <span className="block truncate">{e.en}</span>
              {e.note && <span className="block truncate text-[11px] text-ink-faint">{e.note}</span>}
            </TableCell>
            <TableCell className="pr-6 text-right">{e.keep && <Badge tone="warning">Giữ nguyên</Badge>}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/* ---------- CsvImport: map columns, preview, resolve conflicts ---------- */
const FIELD_LABEL: Record<CsvField, string> = { ja: "JA", reading: "Cách đọc", vi: "Tiếng Việt", en: "Tiếng Anh", note: "Ghi chú", keep: "Không dịch", skip: "Bỏ qua cột" };
const STATUS_BADGE = {
  new: { tone: "success", label: "Mới" },
  dup: { tone: "warning", label: "Trùng" },
  error: { tone: "danger", label: "Thiếu JA" },
  repeat: { tone: "danger", label: "Lặp trong file" },
} as const;
export interface CsvImportProps extends CsvData {
  project: string;
  existing?: Entry[];
  onImport?: (entries: Entry[]) => void;
  onCancel?: () => void;
}
export function CsvImport({ fileName, headers, rows, project, existing = [], onImport, onCancel }: CsvImportProps) {
  const [map, setMap] = React.useState<CsvField[]>(() => headers.map(guessColumn));
  const [policy, setPolicy] = React.useState<"overwrite" | "skip">("skip");
  const jaCol = map.indexOf("ja");
  const projectEntries = existing.filter((x) => x.project === project);
  const status = rowStatuses(rows, jaCol, projectEntries);
  const count = (s: RowStatus) => status.filter((x) => x === s).length;
  const n = { new: count("new"), dup: count("dup"), error: count("error"), repeat: count("repeat") };
  const importCount = n.new + (policy === "overwrite" ? n.dup : 0);
  const overLimit = projectEntries.length + n.new > PROJECT_LIMIT;
  const submit = () => {
    const stamp = Date.now();
    onImport?.(rows.flatMap((r, i) => (status[i] === "new" || (status[i] === "dup" && policy === "overwrite") ? [rowToEntry(r, map, `csv${stamp}-${i}`, project)] : [])));
  };

  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex items-center gap-3">
        <span lang="ja" aria-hidden="true" className="grid h-9 w-9 place-items-center rounded-md bg-sunken font-jp text-[15px] font-bold text-ink">表</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-medium text-ink">{fileName}</p>
          <p className="text-[12px] text-ink-muted">{rows.length} dòng · nhập vào {project}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onCancel}>Chọn file khác</Button>
      </div>

      <div className="overflow-x-auto rounded-md border border-line">
        <table className="w-full border-collapse text-left text-[13px]">
          <thead className="bg-sunken">
            <tr>
              <th className="w-[96px] whitespace-nowrap px-3 py-2 align-bottom text-[12px] font-medium text-ink-muted">Trạng thái</th>
              {headers.map((h, i) => (
                <th key={i} className="min-w-[132px] px-2 py-2 align-top font-normal">
                  <span lang="ja" className="mb-1 block truncate font-jp text-[12px] text-ink-muted">“{h}”</span>
                  <NativeSelect aria-label={`Cột ${h}`} value={map[i]} onChange={(ev) => setMap(map.map((m, j) => (j === i ? (ev.target.value as CsvField) : m)))} className="w-full">
                    {(Object.keys(FIELD_LABEL) as CsvField[]).map((f) => <option key={f} value={f}>{FIELD_LABEL[f]}</option>)}
                  </NativeSelect>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, 6).map((r, i) => (
              <tr key={i} className={cn("border-t border-line",)}>
                <td className="px-3 py-1.5">
                  <Badge tone={STATUS_BADGE[status[i]].tone}>{STATUS_BADGE[status[i]].label}</Badge>
                </td>
                {headers.map((_, j) => (
                  <td key={j} lang={map[j] === "ja" || map[j] === "reading" ? "ja" : undefined} className={cn("max-w-[180px] truncate px-2 py-1.5", map[j] === "skip" ? "text-ink-faint line-through" : "text-ink", (map[j] === "ja" || map[j] === "reading") && "font-jp")}>{r[j]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length > 6 && <p className="border-t border-line px-3 py-1.5 text-[12px] text-ink-muted">và {rows.length - 6} dòng nữa</p>}
      </div>

      {jaCol < 0 && <Callout tone="danger" glyph="欠">Chưa có cột nào được gán là JA. Chọn cột chứa thuật ngữ tiếng Nhật để tiếp tục.</Callout>}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]">
        <span className="text-ink"><b className="font-semibold">{n.new}</b> mục mới</span>
        <span className="text-ink"><b className="font-semibold">{n.dup}</b> mục trùng với {project}</span>
        {n.error > 0 && <span className="text-shu"><b className="font-semibold">{n.error}</b> dòng thiếu JA, sẽ bị bỏ qua</span>}
        {n.repeat > 0 && <span className="text-shu"><b className="font-semibold">{n.repeat}</b> dòng lặp lại trong file, sẽ bị bỏ qua</span>}
      </div>
      {overLimit && <Callout tone="danger" glyph="満">Import sẽ vượt giới hạn 2.000 mục của {project}. Xoá bớt mục cũ hoặc chia nhỏ file.</Callout>}
      {n.dup > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[13px] text-ink-muted">Với mục trùng</span>
          <Segmented label="Với mục trùng" value={policy} onChange={setPolicy} options={[{ value: "skip", label: "Giữ bản hiện có" }, { value: "overwrite", label: "Ghi đè bằng CSV" }]} />
        </div>
      )}
      <div className="sticky bottom-0 -mx-6 -mb-6 flex items-center justify-end gap-2 border-t border-line bg-surface px-6 py-4">
        <Button variant="ghost" onClick={onCancel}>Huỷ</Button>
        <Button variant="primary" disabled={jaCol < 0 || importCount === 0 || overLimit} onClick={submit}>Import {importCount} mục</Button>
      </div>
    </div>
  );
}

/** Empty import state: the drop target. */
export function CsvDrop({ onFile, error }: { onFile: (file: File) => void; error?: string }) {
  const input = React.useRef<HTMLInputElement>(null);
  const [over, setOver] = React.useState(false);
  return (
    <div className="flex flex-col gap-3 p-6">
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files[0]; if (f) onFile(f); }}
        className={cn("flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed px-6 py-10 text-center hover:border-ai hover:bg-ai-soft focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring", over && "border-ai bg-ai-soft")}
      >
        <span lang="ja" aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-md bg-sunken font-jp text-[18px] font-bold text-ink">表</span>
        <span className="text-[14px] font-medium text-ink">Kéo file CSV vào đây, hoặc nhấn để chọn file</span>
        <span className="max-w-[46ch] text-[13px] text-ink-muted">Cột bắt buộc: JA. Nên có: Tiếng Việt, Tiếng Anh. Tuỳ chọn: cách đọc, ghi chú, không dịch. Hàng đầu tiên là tên cột; file Excel lưu dạng “CSV UTF-8”.</span>
      </button>
      <input ref={input} type="file" accept=".csv,text/csv" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onFile(f); }} />
      {error && <div role="alert"><Callout tone="danger" glyph="誤">{error}</Callout></div>}
    </div>
  );
}
