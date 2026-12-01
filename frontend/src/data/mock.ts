/**
 * Dữ liệu mẫu của bản thiết kế. Bản dịch, câu viết lại và trạng thái lỗi ở đây
 * là giả lập; khi nối backend Wails/Go thì thay file này.
 */
import type { NoticeKind, Tone } from "@/components/launcher/launcher";
import type { Entry } from "@/lib/search";

export const ACTIVE_PROJECT = "Hanami EC";
export const PROJECTS = [ACTIVE_PROJECT, "Sakura HR"];

export const SAMPLE_GLOSSARY: Entry[] = [
  { id: "p1", ja: "ログイン画面", reading: "ろぐいんがめん", vi: "Màn hình Đăng nhập", en: "Login screen", note: "Viết hoa 'Đăng nhập' theo spec", project: "Hanami EC" },
  { id: "p2", ja: "ログイン", reading: "ろぐいん", vi: "Đăng nhập", en: "Login", project: "Hanami EC" },
  { id: "p3", ja: "会員登録画面", reading: "かいいんとうろくがめん", vi: "Màn hình Đăng ký thành viên", en: "Sign-up screen", project: "Hanami EC" },
  { id: "p4", ja: "Hanami Pay", vi: "Hanami Pay", en: "Hanami Pay", note: "Tên sản phẩm", project: "Hanami EC", keep: true },
  { id: "p5", ja: "結合テスト", reading: "けつごうてすと", vi: "Kiểm thử tích hợp (IT)", en: "Integration test", note: "Dự án gọi tắt là IT", project: "Hanami EC" },
  { id: "c1", ja: "ログイン", reading: "ろぐいん", vi: "đăng nhập", en: "login" },
  { id: "c2", ja: "仕様書", reading: "しようしょ", vi: "tài liệu đặc tả", en: "specification" },
  { id: "c3", ja: "結合テスト", reading: "けつごうてすと", vi: "kiểm thử tích hợp", en: "integration test" },
  { id: "c4", ja: "不具合", reading: "ふぐあい", vi: "lỗi, bug", en: "defect" },
  { id: "c5", ja: "納期", reading: "のうき", vi: "hạn bàn giao", en: "delivery date" },
  { id: "c6", ja: "画面遷移", reading: "がめんせんい", vi: "chuyển màn hình", en: "screen transition" },
  { id: "c7", ja: "受入テスト", reading: "うけいれてすと", vi: "kiểm thử nghiệm thu", en: "acceptance test" },
  { id: "c8", ja: "見積", reading: "みつもり", vi: "báo giá, ước lượng", en: "estimate" },
  { id: "c9", ja: "本番環境", reading: "ほんばんかんきょう", vi: "môi trường production", en: "production environment" },
  { id: "c10", ja: "改修", reading: "かいしゅう", vi: "chỉnh sửa, cải tiến", en: "modification" },
  { id: "c11", ja: "議事録", reading: "ぎじろく", vi: "biên bản họp", en: "meeting minutes" },
];

export const CLIENT_MSG = "お疲れ様です。先日ご提出いただいた結合テストの結果について、ログイン画面でエラーが発生しているようです。原因と対応予定日をご教示いただけますでしょうか。";
export const TRANSLATION: Record<"VI" | "EN", string> = {
  VI: "Chào anh/chị. Về kết quả Kiểm thử tích hợp (IT) bên mình nộp hôm trước, có vẻ Màn hình Đăng nhập đang phát sinh lỗi. Anh/chị cho bên tôi biết nguyên nhân và ngày dự kiến xử lý được không ạ?",
  EN: "Thank you for your work. Regarding the Integration test results you submitted the other day, an error seems to occur on the Login screen. Could you let us know the cause and when you plan to fix it?",
};
export const REPLY_VI = "Bên em đã xác định được nguyên nhân, sẽ sửa xong trước thứ Sáu 16/10.";
export const REWRITES: Record<Tone, { label: string; ja: string; back: string }[]> = {
  sonkei: [
    { label: "Phương án chính · Email khách hàng", ja: "いつも大変お世話になっております。\nご指摘いただきましたログイン画面のエラーにつきまして、原因を特定いたしました。10月16日（金）までに修正を完了する予定でございます。\n引き続きよろしくお願いいたします。", back: "Cảm ơn anh/chị luôn hỗ trợ. Về lỗi Màn hình Đăng nhập anh/chị đã chỉ ra, bên em đã xác định được nguyên nhân và dự kiến sửa xong trước thứ Sáu 16/10." },
    { label: "Ngắn hơn", ja: "ログイン画面のエラーは原因を特定いたしました。10月16日（金）までに修正いたします。", back: "Lỗi Màn hình Đăng nhập đã xác định được nguyên nhân. Bên em sẽ sửa trước thứ Sáu 16/10." },
    { label: "Mềm hơn", ja: "ご迷惑をおかけしており申し訳ございません。ログイン画面のエラーの原因を特定いたしましたので、10月16日（金）までに修正できる見込みです。", back: "Xin lỗi vì đã gây phiền. Đã xác định được nguyên nhân lỗi, dự kiến có thể sửa xong trước thứ Sáu 16/10." },
  ],
  teinei: [
    { label: "Phương án chính · Chat với khách hàng", ja: "ログイン画面のエラーですが、原因が特定できました。10月16日（金）までに修正します。", back: "Về lỗi Màn hình Đăng nhập, đã xác định được nguyên nhân. Sẽ sửa trước thứ Sáu 16/10." },
    { label: "Ngắn hơn", ja: "原因特定済みです。16日（金）までに修正します。", back: "Đã xác định nguyên nhân. Sẽ sửa trước thứ Sáu ngày 16." },
    { label: "Mềm hơn", ja: "お待たせしてすみません。原因が分かりましたので、16日（金）までには修正できる見込みです。", back: "Xin lỗi đã để chờ. Đã rõ nguyên nhân, dự kiến sửa xong trước thứ Sáu ngày 16." },
  ],
  casual: [
    { label: "Phương án chính · Chat nội bộ", ja: "ログイン画面のエラー、原因わかりました！16日（金）までに直しますね。", back: "Lỗi màn hình đăng nhập tìm ra nguyên nhân rồi! Sẽ sửa trước thứ Sáu ngày 16 nhé." },
    { label: "Ngắn hơn", ja: "原因わかったので、金曜までに直します。", back: "Biết nguyên nhân rồi, sẽ sửa trước thứ Sáu." },
  ],
};
export const NOTICES: { kind: NoticeKind; title: string; body: string; actions: { keys: string[]; label: string }[] }[] = [
  { kind: "clipboard-empty", title: "Clipboard đang trống", body: "Copy đoạn văn cần dịch rồi nhấn Alt+T, hoặc gõ thẳng vào ô phía trên.", actions: [{ keys: ["Esc"], label: "Đóng" }] },
  { kind: "not-text", title: "Clipboard đang chứa ảnh, không phải văn bản", body: "App chỉ dịch được văn bản. Copy lại phần chữ, hoặc gõ nội dung vào ô phía trên.", actions: [{ keys: ["Esc"], label: "Đóng" }] },
  { kind: "too-long", title: "Đoạn văn dài 5.812 ký tự, vượt giới hạn 4.000", body: "Cắt còn 4.000 ký tự đầu để dịch, hoặc chia đoạn và dịch từng phần.", actions: [{ keys: ["Enter"], label: "Cắt và dịch" }, { keys: ["Esc"], label: "Huỷ" }] },
  { kind: "offline", title: "Không có kết nối mạng", body: "Yêu cầu chưa được gửi đi. Tra từ điển vẫn dùng được vì chạy cục bộ.", actions: [{ keys: ["Ctrl", "R"], label: "Thử lại" }, { keys: ["Alt", "D"], label: "Tra từ điển" }] },
  { kind: "quota", title: "Đã dùng 100% hạn mức tháng 10 ($15,00)", body: "Tăng hạn mức trong Cài đặt để tiếp tục. Hạn mức được đặt lại vào ngày 1/11.", actions: [{ keys: ["Ctrl", ","], label: "Mở Cài đặt" }] },
  { kind: "api-error", title: "Model trả lỗi 529: máy chủ đang quá tải", body: "Thử lại sau vài giây hoặc chuyển sang model dự phòng trong lần này.", actions: [{ keys: ["Ctrl", "R"], label: "Thử lại" }, { keys: ["Ctrl", "M"], label: "Đổi model" }] },
];

