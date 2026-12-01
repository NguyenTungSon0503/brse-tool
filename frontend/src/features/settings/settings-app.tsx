import * as React from "react";
import { Callout, HotkeyRecorder, UsageMeter } from "@/components/forms";
import { CsvDrop, CsvImport, GlossaryForm, GlossaryTable } from "@/components/glossary/glossary";
import { ToneSwitch, type Tone } from "@/components/launcher/launcher";
import { SettingsGroup, SettingsRow, SettingsWindow } from "@/components/settings/settings-window";
import { Toast, useToast } from "@/components/toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { NativeSelect } from "@/components/ui/native-select";
import { Segmented } from "@/components/ui/segmented";
import { Switch } from "@/components/ui/switch";
import { ACTIVE_PROJECT, PROJECTS } from "@/data/mock";
import { mergeEntries, parseCsv, toCsv, type CsvData } from "@/lib/csv";
import { norm, type Entry } from "@/lib/search";
import { DEFAULT_HOTKEYS, HOTKEY_ROWS, useHotkeys } from "./hotkeys";

export type Section = "ai" | "cost" | "keys" | "tone" | "glossary" | "permission";
const NAV: { id: Section; glyph: string; label: string }[] = [
  { id: "ai", glyph: "鍵", label: "Kết nối AI" },
  { id: "cost", glyph: "費", label: "Hạn mức chi phí" },
  { id: "keys", glyph: "盤", label: "Phím tắt" },
  { id: "tone", glyph: "訳", label: "Dịch và văn phong" },
  { id: "glossary", glyph: "辞", label: "Glossary" },
  { id: "permission", glyph: "権", label: "Quyền hệ thống" },
];

function downloadCsv(name: string, entries: Entry[]) {
  // BOM để Excel nhận đúng UTF-8.
  const blob = new Blob([String.fromCodePoint(0xfeff), toCsv(entries)], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export interface SettingsAppProps {
  glossary: Entry[];
  onGlossaryChange: (next: Entry[]) => void;
  initial?: Section;
}

/** Cửa sổ Cài đặt: lưu ngay khi đổi, trừ form glossary. */
export function SettingsApp({ glossary, onGlossaryChange: setGlossary, initial = "glossary" }: SettingsAppProps) {
  const [section, setSection] = React.useState<Section>(initial);
  const [project, setProject] = React.useState(ACTIVE_PROJECT);
  const [view, setView] = React.useState<"project" | "common">("project");
  const [q, setQ] = React.useState("");
  const [editing, setEditing] = React.useState<Entry | "new" | null>(null);
  const [importing, setImporting] = React.useState<"drop" | CsvData | null>(null);
  const [importError, setImportError] = React.useState("");
  const [toast, setToast] = useToast();
  // settings state
  const [provider, setProvider] = React.useState("anthropic");
  const [tested, setTested] = React.useState<"idle" | "ok" | "fail">("idle");
  const [cap, setCap] = React.useState("15");
  const [spent] = React.useState(12.4);
  const hotkeys = useHotkeys();
  const [warnAt, setWarnAt] = React.useState<"70" | "80" | "90">("80");
  const [atCap, setAtCap] = React.useState<"stop" | "ask">("stop");
  const [noPaste, setNoPaste] = React.useState<"copy" | "keep">("copy");
  const [mask, setMask] = React.useState(true);
  const [jaTarget, setJaTarget] = React.useState<"VI" | "EN">("VI");
  const [tones, setTones] = React.useState<Record<string, Tone>>({ email: "sonkei", chat: "teinei", internal: "casual", report: "teinei" });
  const [autoPaste, setAutoPaste] = React.useState<"missing" | "granted">("missing");

  const readCsv = async (file: File) => {
    try {
      setImporting(parseCsv(await file.text(), file.name));
      setImportError("");
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Không đọc được file.");
    }
  };

  const projectEntries = glossary.filter((e) => e.project === project);
  const commonEntries = glossary.filter((e) => !e.project);
  const listed = (view === "project" ? projectEntries : commonEntries).filter((e) => !q || [e.ja, e.reading, e.vi, e.en, e.note].some((f) => f && norm(f).includes(norm(q))));

  let title = "", description = "", actions: React.ReactNode = null, body: React.ReactNode = null;

  if (section === "ai") {
    title = "Kết nối AI";
    description = "Nhà cung cấp và model dùng cho từng loại việc. Key không rời khỏi máy này.";
    body = (
      <>
        <SettingsGroup>
          <SettingsRow label="Nhà cung cấp" htmlFor="s-provider" control={
            <NativeSelect id="s-provider" value={provider} onChange={(e) => { setProvider(e.target.value); setTested("idle"); }} className="w-[200px]">
              <option value="anthropic">Anthropic</option><option value="openai">OpenAI</option><option value="google">Google</option>
            </NativeSelect>} />
          <SettingsRow label="API key" description="Lưu trong Keychain của macOS (Windows: Credential Manager), không lưu dạng văn bản." control={
            <div className="flex items-center gap-2">
              <code className="rounded-sm bg-sunken px-2 py-1.5 text-[12px] text-ink">sk-ant-••••••••9f2c</code>
              <Button size="sm" variant="outline">Thay key</Button>
            </div>}>
            <div className="flex items-center gap-3">
              <Button size="sm" onClick={() => setTested(provider === "google" ? "fail" : "ok")}>Kiểm tra kết nối</Button>
              {tested === "ok" && <span className="flex items-center gap-1.5 text-[13px] text-wakatake"><span className="h-2 w-2 rounded-full bg-wakatake" />Kết nối được, phản hồi sau 412 ms</span>}
              {tested === "fail" && <span className="text-[13px] text-shu">Key bị từ chối (401). Kiểm tra lại key của Google hoặc chọn nhà cung cấp khác.</span>}
            </div>
          </SettingsRow>
        </SettingsGroup>
        <SettingsGroup title="Model theo loại việc">
          <SettingsRow label="Dịch clipboard" description="Model nhanh để token đầu tiên xuất hiện dưới 1,5 giây." control={
            <NativeSelect className="w-[200px]" defaultValue="haiku"><option value="haiku">claude-haiku-5-5</option><option value="sonnet">claude-sonnet-5-5</option></NativeSelect>} />
          <SettingsRow label="Viết lại và chọn văn phong" description="Model mạnh hơn cho kính ngữ. Chậm hơn khoảng 1 giây." control={
            <NativeSelect className="w-[200px]" defaultValue="sonnet"><option value="haiku">claude-haiku-5-5</option><option value="sonnet">claude-sonnet-5-5</option><option value="opus">claude-opus-5-5</option></NativeSelect>} />
          <SettingsRow label="Model dự phòng" description="Dùng khi model chính lỗi hoặc quá tải; launcher hỏi trước khi chuyển." control={
            <NativeSelect className="w-[200px]" defaultValue="sonnet"><option value="none">Không dùng</option><option value="sonnet">claude-sonnet-5-5</option></NativeSelect>} />
        </SettingsGroup>
        <SettingsGroup title="Dữ liệu gửi lên model">
          <SettingsRow label="Che dữ liệu nhạy cảm trước khi gửi" description="Email, số điện thoại và chuỗi giống API key được thay bằng nhãn trước khi gửi, rồi điền lại vào kết quả trên máy này." control={<Switch checked={mask} onCheckedChange={setMask} aria-label="Che dữ liệu nhạy cảm trước khi gửi" />}>
            {mask && (
              <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-md bg-sunken p-3 text-[13px]">
                <span className="text-ink-muted">Trên máy</span><span lang="ja" className="font-jp text-ink">田中様（tanaka@hanami.co.jp, 090-1234-5678）へ連絡します。</span>
                <span className="text-ink-muted">Gửi đi</span><span lang="ja" className="font-jp text-ink">田中様（<mark className="rounded-[2px] bg-yamabuki-soft px-0.5 text-ink">[EMAIL_1]</mark>, <mark className="rounded-[2px] bg-yamabuki-soft px-0.5 text-ink">[PHONE_1]</mark>）へ連絡します。</span>
              </div>
            )}
          </SettingsRow>
          <div className="py-3">
            <Callout tone="warning" glyph="約">Nhiều hợp đồng với khách hàng Nhật cấm đưa thông tin dự án lên dịch vụ bên ngoài. Kiểm tra NDA của dự án và chính sách công ty trước khi dùng với dữ liệu thật, và chọn nhà cung cấp cam kết không dùng dữ liệu API để huấn luyện.</Callout>
          </div>
        </SettingsGroup>
      </>
    );
  } else if (section === "cost") {
    const capN = Math.max(parseFloat(cap.replace(",", ".")) || 0, 0.01);
    title = "Hạn mức chi phí";
    description = "Tháng 10/2026 · đặt lại ngày 1/11.";
    body = (
      <>
        <SettingsGroup>
          <div className="py-3"><UsageMeter spent={spent} cap={capN} warnAt={Number(warnAt) / 100} /></div>
          {spent / capN >= Number(warnAt) / 100 && spent / capN < 1 && <Callout tone="warning" glyph="注">Đã dùng hơn {warnAt}% hạn mức. Khi chạm 100%, app ngừng gửi yêu cầu nhưng tra từ điển vẫn dùng được.</Callout>}
        </SettingsGroup>
        <SettingsGroup>
          <SettingsRow label="Hạn mức tháng" htmlFor="s-cap" description="Ở mức 60 lần dùng mỗi ngày, ước tính khoảng $13,20 mỗi tháng." control={
            <div className="flex items-center gap-1.5"><span className="text-[14px] text-ink-muted">$</span><Input id="s-cap" value={cap} onChange={(e) => setCap(e.target.value)} className="w-[96px] text-right tabular-nums" inputMode="decimal" /></div>} />
          <SettingsRow label="Cảnh báo khi đạt" control={<Segmented label="Mức cảnh báo" value={warnAt} onChange={setWarnAt} options={[{ value: "70", label: "70%" }, { value: "80", label: "80%" }, { value: "90", label: "90%" }]} />} />
          <SettingsRow label="Khi chạm hạn mức" control={<Segmented label="Khi chạm hạn mức" value={atCap} onChange={setAtCap} options={[{ value: "stop", label: "Dừng gửi" }, { value: "ask", label: "Hỏi mỗi lần" }]} />} />
        </SettingsGroup>
      </>
    );
  } else if (section === "keys") {
    title = "Phím tắt";
    description = "Phím tắt toàn cục, dùng được trong mọi app. Nhấn vào tổ hợp để ghi tổ hợp mới.";
    body = (
      <SettingsGroup>
        {HOTKEY_ROWS.map((r) => (
          <SettingsRow key={r.id} label={r.label} description={r.desc} control={
            <HotkeyRecorder keys={hotkeys.keys[r.id]} disabled={r.soon} recording={hotkeys.recording === r.id}
              error={hotkeys.error?.id === r.id ? hotkeys.error.message : undefined}
              onRecord={() => hotkeys.toggle(r.id)} onKeyDown={(e) => hotkeys.capture(r.id, e)} onBlur={hotkeys.stop} />} />
        ))}
        <div className="pt-3"><Button size="sm" variant="ghost" disabled={hotkeys.keys === DEFAULT_HOTKEYS} onClick={hotkeys.reset}>Khôi phục mặc định</Button></div>
      </SettingsGroup>
    );
  } else if (section === "tone") {
    title = "Dịch và văn phong";
    description = "Mặc định khi mở launcher. Trong màn hình kết quả vẫn đổi được bằng Tab và 1 2 3.";
    const ctx = [
      { id: "email", label: "Email khách hàng", desc: "Có lời chào, kết bằng よろしくお願いいたします" },
      { id: "chat", label: "Chat với khách hàng", desc: "PM hoặc kỹ sư phía Nhật, ngắn gọn" },
      { id: "internal", label: "Chat nội bộ", desc: "Đồng nghiệp người Nhật" },
      { id: "report", label: "Báo cáo", desc: "Kết luận, chi tiết, bước tiếp theo" },
    ];
    body = (
      <>
        <SettingsGroup>
          <SettingsRow label="Tiếng Nhật dịch sang" description="Tiếng Việt và tiếng Anh luôn dịch sang tiếng Nhật." control={<Segmented label="Ngôn ngữ đích" value={jaTarget} onChange={setJaTarget} options={[{ value: "VI", label: "Tiếng Việt" }, { value: "EN", label: "Tiếng Anh" }]} />} />
        </SettingsGroup>
        <SettingsGroup title="Văn phong mặc định theo bối cảnh">
          {ctx.map((c) => (
            <SettingsRow key={c.id} label={c.label} description={c.desc} control={<ToneSwitch compact value={tones[c.id]} onChange={(t) => setTones({ ...tones, [c.id]: t })} />} />
          ))}
        </SettingsGroup>
      </>
    );
  } else if (section === "permission") {
    title = "Quyền hệ thống";
    description = "Để tự dán kết quả vào app trước đó, macOS cần quyền Accessibility.";
    body = (
      <SettingsGroup>
        <SettingsRow label="Tự dán (Accessibility)" description={autoPaste === "granted" ? "Đã cấp quyền. Enter sẽ dán thẳng vào app trước đó." : "Chưa cấp quyền. Enter hiện chỉ copy; bạn cần tự nhấn Cmd+V."}
          control={autoPaste === "granted" ? <Badge tone="success">Đã cấp</Badge> : <Badge tone="warning">Chưa cấp</Badge>}>
          {autoPaste === "missing" && (
            <ol className="flex flex-col gap-2 text-[13px] text-ink">
              {["Mở System Settings → Privacy & Security → Accessibility.", "Bật công tắc cạnh BrSE Toolkit.", "Quay lại đây; app tự nhận quyền, không cần khởi động lại."].map((s, i) => (
                <li key={i} className="flex gap-3"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sunken text-[11px] font-semibold text-ink-muted">{i + 1}</span>{s}</li>
              ))}
              <li className="mt-1 flex gap-2"><Button size="sm" variant="primary" onClick={() => setAutoPaste("granted")}>Mở System Settings</Button></li>
            </ol>
          )}
        </SettingsRow>
        <SettingsRow label="Khi không tự dán được" description="Một số app chặn dán tự động. Khi đó app copy kết quả và báo bằng thanh trạng thái." control={<Segmented label="Khi không tự dán được" value={noPaste} onChange={setNoPaste} options={[{ value: "copy", label: "Chỉ copy" }, { value: "keep", label: "Giữ cửa sổ mở" }]} />} />
      </SettingsGroup>
    );
  } else {
    title = "Glossary";
    description = view === "project" ? `${projectEntries.length} / 2.000 mục trong ${project}.` : `${commonEntries.length} / 5.000 mục, áp dụng cho mọi dự án.`;
    actions = editing || importing ? null : (
      <>
        <Button size="sm" variant="outline" onClick={() => { setImporting("drop"); setImportError(""); setEditing(null); }}>Import CSV</Button>
        <Button size="sm" variant="outline" onClick={() => {
          const rows = view === "project" ? projectEntries : commonEntries;
          const name = `${view === "project" ? project.replace(/\s/g, "_") : "dung_chung"}.csv`;
          downloadCsv(name, rows);
          setToast(`Đã export ${rows.length} mục ra ${name}`);
        }}>Export CSV</Button>
        <Button size="sm" variant="primary" onClick={() => setEditing("new")}>Thêm mục</Button>
      </>
    );
    if (importing === "drop") body = <CsvDrop onFile={readCsv} error={importError} />;
    else if (importing) body = (
      <CsvImport key={importing.fileName} {...importing} project={project} existing={glossary}
        onCancel={() => setImporting("drop")}
        onImport={(entries) => { setGlossary(mergeEntries(glossary, entries)); setImporting(null); setView("project"); setToast(`Đã import ${entries.length} mục vào ${project}.`); }} />
    );
    else if (editing) body = (
      <>
        <div className="flex items-center gap-2 border-b border-line px-6 py-2 text-[13px]">
          <button onClick={() => setEditing(null)} className="text-ink-muted hover:text-ink">Glossary</button>
          <span className="text-ink-faint">/</span>
          <span className="font-medium text-ink">{editing === "new" ? "Thêm mục" : <span lang="ja" className="font-jp">{editing.ja}</span>}</span>
        </div>
        <GlossaryForm
          key={editing === "new" ? "new" : editing.id}
          mode={editing === "new" ? "add" : "edit"}
          initial={editing === "new" ? { project: view === "project" ? project : undefined } : editing}
          project={project}
          existing={glossary}
          counts={{ project: projectEntries.length, common: commonEntries.length }}
          onCancel={() => setEditing(null)}
          onDelete={() => { if (editing !== "new") { setGlossary(glossary.filter((g) => g.id !== editing.id)); setToast(`Đã xoá “${editing.ja}”.`); } setEditing(null); }}
          onSave={(entry) => {
            const id = entry.id === "new" ? `u${Date.now()}` : entry.id;
            setGlossary(entry.id === "new" ? [{ ...entry, id }, ...glossary] : glossary.map((g) => (g.id === id ? { ...entry, id } : g)));
            setToast(entry.id === "new" ? `Đã thêm “${entry.ja}”.` : `Đã lưu “${entry.ja}”.`);
            setEditing(null);
          }}
        />
      </>
    );
    else body = (
      <>
        <div className="flex flex-wrap items-center gap-3 px-6 py-3">
          <Segmented label="Glossary" value={view} onChange={setView} options={[{ value: "project", label: "Dự án" }, { value: "common", label: "Dùng chung" }]} />
          {view === "project" && (
            <NativeSelect aria-label="Dự án" value={project} onChange={(e) => setProject(e.target.value)} className="w-[140px] shrink-0">
              {PROJECTS.map((p) => <option key={p}>{p}</option>)}
            </NativeSelect>
          )}
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Lọc: JA, cách đọc, VI, EN" className="ml-auto min-w-[180px] max-w-[260px] flex-1" aria-label="Lọc glossary" />
        </div>
        <GlossaryTable entries={listed} onSelect={(e) => setEditing(e)}
          emptyText={q ? `Không có mục nào chứa “${q}”.` : view === "project" ? `${project} chưa có mục nào. Import file CSV hoặc thêm mục đầu tiên.` : "Từ điển dùng chung đang trống."} />
      </>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      {/* Cửa sổ có kích thước cố định; màn hình hẹp thì cuộn ngang. */}
      <div className="relative flex w-full max-[960px]:overflow-x-auto">
        <SettingsWindow className="mx-auto" nav={NAV.map((n) => ({ ...n, badge: n.id === "permission" && autoPaste === "missing" ? <span className="h-2 w-2 rounded-full bg-yamabuki" role="img" aria-label="Cần xử lý" /> : undefined }))}
          active={section} onNavigate={(id) => { setSection(id as Section); setEditing(null); setImporting(null); hotkeys.stop(); }} title={title} description={description} actions={actions}>
          {body}
        </SettingsWindow>
        <Toast message={toast} className="bottom-10" />
      </div>
      <p className="text-[12px] text-ink-muted">Trong form glossary: <Kbd>Ctrl</Kbd><Kbd>Enter</Kbd> lưu, <Kbd>Esc</Kbd> huỷ.</p>
    </div>
  );
}
