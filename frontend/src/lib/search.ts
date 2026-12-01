/**
 * F-14 fuzzy dictionary search — reference implementation used by the
 * DictRow highlight and the Launcher prototype. Normalisation keeps string
 * length (one char in, one char out) so match indices map back onto the
 * displayed text for highlighting.
 */
export type Entry = {
  id: string;
  ja: string;
  reading?: string;
  vi: string;
  en: string;
  note?: string;
  /** Project name, or undefined for the shared dictionary ("Chung"). */
  project?: string;
  keep?: boolean;
};

export type Field = "ja" | "reading" | "vi" | "en" | "note";
export type Hit = { entry: Entry; score: number; field: Field; indices: number[] };

const strip = (c: string) => {
  if (c === "đ" || c === "Đ") return "d";
  // NFC ghép lại dakuten: chỉ bỏ dấu Latin, が không được thành か.
  return c.normalize("NFD").replace(/(?![\u{3099}\u{309a}])\p{M}/gu, "").normalize("NFC").toLowerCase();
};
const kata2hira = (c: string) => {
  const code = c.charCodeAt(0);
  return code >= 0x30a1 && code <= 0x30f6 ? String.fromCharCode(code - 0x60) : c;
};
const isHalfKana = (c: string) => c >= "｡" && c <= "ﾟ";
const widthFold = (c: string) => {
  const code = c.charCodeAt(0);
  if (code >= 0xff01 && code <= 0xff5e) return String.fromCharCode(code - 0xfee0);
  return code === 0x3000 ? " " : c;
};

/**
 * Normalise and remember which source characters produced each output
 * character (ｶﾞ → が, or decomposed "e" + accent → "e"), so match indices map
 * back onto the displayed text for highlighting.
 */
function fold(s: string) {
  const src = Array.from(s);
  let text = "";
  const spans: number[][] = [];
  for (let i = 0; i < src.length; i++) {
    let c = src[i];
    const span = [i];
    if (isHalfKana(c)) {
      const next = src[i + 1];
      const voiced = next === "ﾞ" || next === "ﾟ" ? (c + next).normalize("NFKC") : "";
      if (voiced.length === 1) { c = voiced; span.push(++i); }
      else c = c.normalize("NFKC");
    }
    const out = kata2hira(strip(widthFold(c)));
    if (!out) { spans[spans.length - 1]?.push(...span); continue; }
    for (const ch of out) { text += ch; spans.push(span.slice()); }
  }
  return { text, spans };
}

/** Vietnamese diacritics, đ→d, case, full/half-width, katakana→hiragana. */
export const norm = (s: string) => fold(s).text;

const ROMA: Record<string, string> = {
  kya:"きゃ",kyu:"きゅ",kyo:"きょ",sha:"しゃ",shu:"しゅ",sho:"しょ",chi:"ち",cha:"ちゃ",chu:"ちゅ",cho:"ちょ",tsu:"つ",shi:"し",
  nya:"にゃ",nyu:"にゅ",nyo:"にょ",hya:"ひゃ",hyu:"ひゅ",hyo:"ひょ",mya:"みゃ",myu:"みゅ",myo:"みょ",rya:"りゃ",ryu:"りゅ",ryo:"りょ",
  gya:"ぎゃ",gyu:"ぎゅ",gyo:"ぎょ",ja:"じゃ",ju:"じゅ",jo:"じょ",ji:"じ",bya:"びゃ",byu:"びゅ",byo:"びょ",pya:"ぴゃ",pyu:"ぴゅ",pyo:"ぴょ",fu:"ふ",
  ka:"か",ki:"き",ku:"く",ke:"け",ko:"こ",sa:"さ",si:"し",su:"す",se:"せ",so:"そ",ta:"た",ti:"ち",tu:"つ",te:"て",to:"と",
  na:"な",ni:"に",nu:"ぬ",ne:"ね",no:"の",ha:"は",hi:"ひ",hu:"ふ",he:"へ",ho:"ほ",ma:"ま",mi:"み",mu:"む",me:"め",mo:"も",
  ya:"や",yu:"ゆ",yo:"よ",ra:"ら",ri:"り",ru:"る",re:"れ",ro:"ろ",wa:"わ",wo:"を",ga:"が",gi:"ぎ",gu:"ぐ",ge:"げ",go:"ご",
  za:"ざ",zi:"じ",zu:"ず",ze:"ぜ",zo:"ぞ",da:"だ",di:"ぢ",du:"づ",de:"で",do:"ど",ba:"ば",bi:"び",bu:"ぶ",be:"べ",bo:"ぼ",
  pa:"ぱ",pi:"ぴ",pu:"ぷ",pe:"ぺ",po:"ぽ",a:"あ",i:"い",u:"う",e:"え",o:"お",
};
/** Romaji → hiragana (Hepburn + kunrei basics). Returns null when the input is not clean romaji. */
export function romajiToKana(q: string): string | null {
  const s = q.toLowerCase().replace(/[^a-z]/g, "");
  if (!s) return null;
  let out = "", i = 0;
  while (i < s.length) {
    const c = s[i], n = s[i + 1];
    if (c === n && c && !"aiueon".includes(c)) { out += "っ"; i++; continue; }
    if (c === "n" && (n === undefined || (!"aiueoy".includes(n)))) { out += "ん"; i += n === "n" ? 2 : 1; continue; }
    let hit = false;
    for (const len of [3, 2, 1]) {
      const k = s.slice(i, i + len);
      if (ROMA[k]) { out += ROMA[k]; i += len; hit = true; break; }
    }
    if (!hit) return null;
  }
  return out;
}

/** Optimal-string-alignment distance (Damerau): "loign" ↔ "login" = 1. */
function osa(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

const range = (from: number, len: number) => Array.from({ length: len }, (_, k) => from + k);

/** Score one query against one field. 4 exact · 3 prefix · 2 contains · 1 fuzzy · 0 none. */
export function matchField(text: string, q: string): { score: number; indices: number[] } {
  const { text: t, spans } = fold(text);
  const m = matchNormalised(t, q);
  return { score: m.score, indices: m.indices.flatMap((i) => spans[i] ?? []) };
}

function matchNormalised(t: string, q: string): { score: number; indices: number[] } {
  if (!q || !t) return { score: 0, indices: [] };
  if (t === q) return { score: 4, indices: range(0, t.length) };
  if (t.startsWith(q)) return { score: 3, indices: range(0, q.length) };
  const at = t.indexOf(q);
  if (at >= 0) return { score: 2, indices: range(at, q.length) };
  // typo tolerance per word: 1 edit for ≤5 chars, 2 above
  const max = q.length <= 5 ? 1 : 2;
  let pos = 0;
  for (const w of t.split(/[\s/・-]+/)) {
    const start = t.indexOf(w, pos); pos = start + w.length;
    if (w && osa(w, q, max) <= max) return { score: 1, indices: range(start, w.length) };
  }
  // non-contiguous subsequence
  const idx: number[] = []; let j = 0;
  for (let i = 0; i < t.length && j < q.length; i++) if (t[i] === q[j]) { idx.push(i); j++; }
  if (j === q.length && q.length >= 3) return { score: 1, indices: idx };
  return { score: 0, indices: [] };
}

export type Scope = "all" | "project" | "common";

export function search(entries: Entry[], query: string, scope: Scope = "all", limit = 20): Hit[] {
  const q = norm(query.trim()).replace(/\s+/g, " ");
  if (!q) return [];
  const kana = romajiToKana(query);
  const hits: Hit[] = [];
  for (const e of entries) {
    if (scope === "project" && !e.project) continue;
    if (scope === "common" && e.project) continue;
    let best: Hit | null = null;
    const tryField = (field: Field, text: string | undefined, qq: string) => {
      if (!text) return;
      const m = matchField(text, qq);
      if (m.score > (best?.score ?? 0)) best = { entry: e, field, score: m.score, indices: m.indices };
    };
    tryField("ja", e.ja, q);
    tryField("vi", e.vi, q);
    tryField("en", e.en, q);
    tryField("reading", e.reading, q);
    if (kana) { tryField("reading", e.reading, kana); tryField("ja", e.ja, kana); }
    tryField("note", e.note, q);
    if (best) hits.push(best);
  }
  return hits
    .sort((a, b) => b.score - a.score || Number(!!b.entry.project) - Number(!!a.entry.project))
    .slice(0, limit);
}
