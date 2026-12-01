import * as React from "react";
import {
  CommandGroup, CommandItem, DictRow, Launcher, ResultPane, RewriteOption, StateNotice, StatusBar, ToneSwitch, TONES,
  type StatusBarProps, type Tone,
} from "@/components/launcher/launcher";
import { GlossaryForm } from "@/components/glossary/glossary";
import { Toast, useToast } from "@/components/toast";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ACTIVE_PROJECT, CLIENT_MSG, NOTICES, REPLY_VI, REWRITES, TRANSLATION } from "@/data/mock";
import { search, type Entry, type Scope } from "@/lib/search";
import { cn } from "@/lib/utils";
import { useStream } from "./use-stream";

export type Screen = "commands" | "translate" | "rewrite" | "dictionary" | "states";
const SCREENS: { id: Screen; label: string }[] = [
  { id: "commands", label: "Launcher" },
  { id: "translate", label: "Dịch clipboard" },
  { id: "rewrite", label: "Viết lại" },
  { id: "dictionary", label: "Tra từ điển" },
  { id: "states", label: "Trạng thái lỗi" },
];
const SCOPES: { id: Scope; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "project", label: ACTIVE_PROJECT },
  { id: "common", label: "Dùng chung" },
];
const JAPANESE = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;

const GLYPH_PREFIX = (
  <span lang="ja" className="grid h-7 w-7 place-items-center rounded-sm bg-ai font-jp text-[13px] font-semibold text-ai-ink">辞</span>
);

type FormState = null | { mode: "add" | "edit"; entry: Partial<Entry> };

export interface LauncherAppProps {
  glossary: Entry[];
  onGlossaryChange: (next: Entry[]) => void;
  onOpenSettings: () => void;
  initial?: Screen;
}

/** Launcher v0.1: mọi màn hình và trạng thái trong PRD, chạy trên dữ liệu mẫu. */
export function LauncherApp({ glossary, onGlossaryChange, onOpenSettings, initial = "translate" }: LauncherAppProps) {
  const [screen, setScreen] = React.useState<Screen>(initial);
  const [target, setTarget] = React.useState<"VI" | "EN">("VI");
  const [run, setRun] = React.useState(0);
  const [tone, setTone] = React.useState<Tone>("teinei");
  const [pick, setPick] = React.useState(0);
  const [reply, setReply] = React.useState("");
  const [draft, setDraft] = React.useState(REPLY_VI);
  const [query, setQuery] = React.useState("dang nhap");
  const [scope, setScope] = React.useState<Scope>("all");
  const [sel, setSel] = React.useState(0);
  const [notice, setNotice] = React.useState(0);
  const [cmd, setCmd] = React.useState(0);
  const [form, setForm] = React.useState<FormState>(null);
  const [toast, setToast] = useToast();
  const frame = React.useRef<HTMLDivElement>(null);

  const { out, streaming } = useStream(TRANSLATION[target], `${screen === "translate"}:${run}`);
  const visible = React.useMemo(() => glossary.filter((e) => !e.project || e.project === ACTIVE_PROJECT), [glossary]);
  const hits = React.useMemo(() => search(visible, query, scope), [visible, query, scope]);

  const go = (next: Screen) => { setScreen(next); setForm(null); };
  const changeTone = (next: Tone) => { setTone(next); setPick(0); };
  const changeQuery = (next: string) => { setQuery(next); setSel(0); };
  const changeScope = (next: Scope) => { setScope(next); setSel(0); };
  const openAddForm = () => setForm({ mode: "add", entry: JAPANESE.test(query) ? { ja: query } : { vi: query } });
  const startRewrite = () => { if (reply.trim()) setDraft(reply); setPick(0); go("rewrite"); };

  const copy = (text: string, done: string) => {
    const fail = () => setToast("Không copy được. Trình duyệt đang chặn quyền clipboard.");
    if (!navigator.clipboard) return fail();
    navigator.clipboard.writeText(text).then(() => setToast(done), fail);
  };

  // Bàn phím trước tiên: đổi màn hình là con trỏ về ô nhập của launcher.
  React.useEffect(() => {
    if (!form) frame.current?.querySelector<HTMLInputElement>("[data-command]")?.focus({ preventScroll: true });
  }, [screen, form]);

  React.useEffect(() => {
    frame.current?.querySelector('[role="option"][aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [cmd, sel, pick]);

  const commands = [
    { glyph: "訳", title: "Dịch clipboard", subtitle: "JA → VI · tự nhận diện ngôn ngữ", keys: ["Alt", "T"], run: () => go("translate") },
    { glyph: "書", title: "Viết lại theo bối cảnh", subtitle: `Chat với khách hàng · ${TONES.find((t) => t.id === tone)?.ja}`, keys: ["Alt", "R"], run: startRewrite },
    { glyph: "辞", title: "Tra từ điển", subtitle: `Glossary ${ACTIVE_PROJECT} + từ điển dùng chung`, keys: ["Alt", "D"], run: () => go("dictionary") },
    { glyph: "切", title: "Đổi dự án", subtitle: `Đang dùng: ${ACTIVE_PROJECT}`, run: () => setToast("Màn hình đổi dự án chưa có trong bản thiết kế.") },
    { glyph: "設", title: "Cài đặt", subtitle: "API key, hạn mức, hotkey", run: onOpenSettings },
  ];

  const move = (e: React.KeyboardEvent, set: React.Dispatch<React.SetStateAction<number>>, length: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    set((v) => Math.max(0, Math.min(v + (e.key === "ArrowDown" ? 1 : -1), length - 1)));
  };

  const onKey = (e: React.KeyboardEvent) => {
    // RadioGroup của Radix đã tự xử lý phím mũi tên; IME tiếng Nhật đang gõ thì bỏ qua.
    if (e.defaultPrevented || e.nativeEvent.isComposing) return;
    const el = e.target as HTMLElement;
    const inCommand = el.hasAttribute("data-command");
    const typing = el instanceof HTMLTextAreaElement || (el instanceof HTMLInputElement && !el.readOnly);
    const mod = e.ctrlKey || e.metaKey;

    // Dùng e.code vì Option trên macOS đổi ký tự của e.key.
    if (e.altKey && !mod) {
      const action = { KeyT: () => go("translate"), KeyR: startRewrite, KeyD: () => go("dictionary") }[e.code];
      if (action) { e.preventDefault(); action(); }
      return;
    }
    if (mod && e.key === ",") { e.preventDefault(); onOpenSettings(); return; }
    if (form) return;
    if (e.key === "Escape" && screen !== "commands") { e.preventDefault(); go("commands"); return; }

    // Enter trên nút hoặc tab phải giữ hành vi mặc định.
    const enter = e.key === "Enter" && inCommand;

    if (screen === "commands") {
      move(e, setCmd, commands.length);
      if (enter) { e.preventDefault(); commands[cmd].run(); }
    }
    if (screen === "translate") {
      if (e.key === "Tab" && inCommand && !e.shiftKey) { e.preventDefault(); setTarget((t) => (t === "VI" ? "EN" : "VI")); }
      if (mod && e.key.toLowerCase() === "r") { e.preventDefault(); setRun((r) => r + 1); }
      if (enter) { e.preventDefault(); copy(TRANSLATION[target], "Đã copy bản dịch."); }
    }
    if (screen === "rewrite") {
      const next = TONES.find((t) => t.key === e.key);
      if (next && !typing && !mod) changeTone(next.id);
      move(e, setPick, REWRITES[tone].length);
      if (enter) { e.preventDefault(); copy(REWRITES[tone][pick].ja, "Đã copy câu viết lại."); }
    }
    if (screen === "dictionary") {
      const hit = hits[sel];
      move(e, setSel, hits.length);
      if (e.key === "Tab" && inCommand && !e.shiftKey) {
        e.preventDefault();
        changeScope(SCOPES[(SCOPES.findIndex((s) => s.id === scope) + 1) % SCOPES.length].id);
      }
      if (enter) {
        e.preventDefault();
        if (hit) copy(hit.entry.ja, `Đã copy “${hit.entry.ja}”.`);
        else if (query.trim()) openAddForm();
      }
      if (mod && hit) {
        const column = { "1": hit.entry.ja, "2": hit.entry.vi, "3": hit.entry.en }[e.key];
        if (column !== undefined) { e.preventDefault(); copy(column, `Đã copy “${column}”.`); }
        if (e.key.toLowerCase() === "e") { e.preventDefault(); setForm({ mode: "edit", entry: hit.entry }); }
      }
    }
  };

  const commandInput = (props: React.ComponentProps<"input"> & { placeholder: string }) => (
    <Input data-command variant="command" aria-label={props.placeholder} {...props} />
  );
  const status = (hints: StatusBarProps["hints"], withTone?: Tone) => <StatusBar project={ACTIVE_PROJECT} tone={withTone} hints={hints} />;

  let input: React.ReactNode, body: React.ReactNode, footer: React.ReactNode;

  if (screen === "commands") {
    input = commandInput({ value: "お疲れ様です。先日ご提出いただいた…", readOnly: true, placeholder: "Tìm lệnh hoặc dán văn bản" });
    const item = (c: (typeof commands)[number], i: number) => (
      <CommandItem key={c.title} glyph={c.glyph} title={c.title} subtitle={c.subtitle} keys={c.keys} selected={i === cmd} onSelect={() => { setCmd(i); c.run(); }} />
    );
    body = (
      <div role="listbox" aria-label="Lệnh">
        <CommandGroup heading="Dùng với clipboard">{commands.slice(0, 3).map(item)}</CommandGroup>
        <CommandGroup heading="Dự án và cài đặt">{commands.slice(3).map((c, i) => item(c, i + 3))}</CommandGroup>
      </div>
    );
    footer = status([{ keys: ["↑", "↓"], label: "Chọn" }, { keys: ["Enter"], label: "Chạy" }], tone);
  } else if (screen === "translate") {
    input = commandInput({ value: reply, onChange: (e) => setReply(e.target.value), placeholder: "Gõ ý trả lời bằng tiếng Việt rồi nhấn Alt+R" });
    body = <ResultPane from="JA" to={target} source={CLIENT_MSG} output={out} streaming={streaming} terms={["結合テスト = Kiểm thử tích hợp (IT)", "ログイン画面 = Màn hình Đăng nhập"]} />;
    footer = status([{ keys: ["Tab"], label: target === "VI" ? "Sang EN" : "Sang VI" }, { keys: ["Ctrl", "R"], label: "Dịch lại" }, { keys: ["Enter"], label: "Dán" }]);
  } else if (screen === "rewrite") {
    input = commandInput({ value: draft, readOnly: true, placeholder: "Ý muốn viết" });
    body = (
      <div className="flex flex-col gap-3 px-5 py-4">
        <ToneSwitch value={tone} onChange={changeTone} className="self-start" />
        <div role="listbox" aria-label="Phương án" className="flex flex-col gap-2">
          {REWRITES[tone].map((r, i) => <RewriteOption key={r.label} {...r} selected={i === pick} onSelect={() => setPick(i)} />)}
        </div>
      </div>
    );
    footer = status([{ keys: ["1", "2", "3"], label: "Văn phong" }, { keys: ["↑", "↓"], label: "Phương án" }, { keys: ["Enter"], label: "Dán" }], tone);
  } else if (screen === "dictionary" && form) {
    input = (
      <>
        <span className="pl-5">{GLYPH_PREFIX}</span>
        <p className="flex h-14 items-center px-5 text-[17px] text-ink">{form.mode === "add" ? "Thêm mục vào glossary" : "Sửa mục glossary"}</p>
      </>
    );
    body = (
      <GlossaryForm compact mode={form.mode} initial={form.entry} project={ACTIVE_PROJECT} existing={visible}
        counts={{ project: visible.filter((g) => g.project).length, common: visible.filter((g) => !g.project).length }}
        onCancel={() => setForm(null)}
        onSave={(entry) => {
          const id = entry.id === "new" ? `u${Date.now()}` : entry.id;
          onGlossaryChange(entry.id === "new" ? [{ ...entry, id }, ...glossary] : glossary.map((g) => (g.id === id ? { ...entry, id } : g)));
          changeQuery(entry.ja);
          setForm(null);
        }} />
    );
    footer = status([{ keys: ["Ctrl", "Enter"], label: "Lưu" }, { keys: ["Esc"], label: "Quay lại" }]);
  } else if (screen === "dictionary") {
    input = (
      <>
        <span className="pl-5">{GLYPH_PREFIX}</span>
        {commandInput({ value: query, onChange: (e) => changeQuery(e.target.value), placeholder: "Tra thuật ngữ: không dấu, romaji, sai chính tả đều được" })}
      </>
    );
    body = (
      <div className="py-2">
        <div className="flex items-center gap-1 px-5 pb-2">
          <RadioGroup value={scope} onValueChange={(v) => changeScope(v as Scope)} orientation="horizontal" aria-label="Phạm vi" className="flex gap-1">
            {SCOPES.map((s) => (
              <RadioGroupItem key={s.id} value={s.id} className="rounded-sm px-2 py-1 text-[12px] font-medium text-ink-muted hover:bg-sunken data-[state=checked]:bg-ink data-[state=checked]:text-surface">{s.label}</RadioGroupItem>
            ))}
          </RadioGroup>
          <span className="ml-auto text-[12px] text-ink-muted">{hits.length} kết quả</span>
        </div>
        {hits.length ? (
          <div role="listbox" aria-label="Kết quả tra" className="px-2">{hits.map((h, i) => <DictRow key={h.entry.id} {...h} selected={i === sel} onSelect={() => setSel(i)} />)}</div>
        ) : (
          <StateNotice kind="no-match" title={query ? `Không có mục nào khớp “${query}”` : "Gõ để tra"} body={query ? `Thêm thuật ngữ này vào glossary của ${ACTIVE_PROJECT} để lần sau dùng đúng từ.` : "Thử: dang nhap, shiyousho, loign."} actions={query ? [{ keys: ["Enter"], label: "Thêm mục mới" }] : []} />
        )}
        {!hits.length && query.trim() && (
          <div className="px-5"><button type="button" onClick={openAddForm} className="text-[13px] font-medium text-ai-text underline underline-offset-2">Thêm “{query}” vào glossary</button></div>
        )}
        <div className="flex flex-wrap gap-2 px-5 pt-3 text-[12px] text-ink-muted">
          Thử:
          {["dang nhap", "shiyousho", "loign", "nghiem thu", "決済画面"].map((q) => (
            <button key={q} type="button" onClick={() => changeQuery(q)} className="rounded-xs bg-sunken px-1.5 text-ink hover:bg-line">{q}</button>
          ))}
        </div>
      </div>
    );
    footer = status([{ keys: ["Tab"], label: "Phạm vi" }, { keys: ["Enter"], label: "Dán JA" }, { keys: ["Ctrl", "2"], label: "Copy VI" }, { keys: ["Ctrl", "E"], label: "Sửa" }]);
  } else {
    const n = NOTICES[notice];
    input = commandInput({ value: "", readOnly: true, placeholder: "Tìm lệnh hoặc dán văn bản" });
    body = (
      <>
        <StateNotice {...n} />
        <div className="flex flex-wrap gap-1.5 border-t px-5 py-3">
          {NOTICES.map((x, i) => (
            <button key={x.kind} type="button" aria-pressed={i === notice} onClick={() => setNotice(i)} className={cn("rounded-sm px-2 py-1 text-[12px]", i === notice ? "bg-ink text-surface" : "bg-sunken text-ink-muted hover:text-ink")}>{x.title.split(/, |: /)[0]}</button>
          ))}
        </div>
      </>
    );
    footer = status([{ keys: ["Esc"], label: "Đóng" }]);
  }

  return (
    <Tabs value={screen} onValueChange={(v) => go(v as Screen)} activationMode="manual" className="flex w-full flex-col items-center gap-4">
      <TabsList aria-label="Màn hình">
        {SCREENS.map((s) => <TabsTrigger key={s.id} value={s.id}>{s.label}</TabsTrigger>)}
      </TabsList>
      <TabsContent value={screen} tabIndex={-1} className="relative flex w-full justify-center">
        <div ref={frame} onKeyDown={onKey} className="flex w-full justify-center">
          <Launcher input={input} footer={footer}>{body}</Launcher>
        </div>
        <Toast message={toast} className="bottom-14" />
      </TabsContent>
      <p className="text-center text-[12px] text-ink-muted">
        Bấm vào khung launcher rồi dùng phím: <Kbd>Tab</Kbd> <Kbd>1</Kbd><Kbd>2</Kbd><Kbd>3</Kbd> <Kbd>↑</Kbd><Kbd>↓</Kbd> <Kbd>Esc</Kbd> như trong app thật.
      </p>
    </Tabs>
  );
}
