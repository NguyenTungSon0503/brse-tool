# BrSE Toolkit Constitution

## Core Principles

### I. Keyboard-First
- Mọi thao tác MUST thực hiện được hoàn toàn bằng bàn phím. Chuột chỉ là lựa chọn thêm.
- Mỗi việc MUST cần tối đa 3 lần nhấn phím. Một tổ hợp (ví dụ `Alt+T`, `Cmd/Ctrl+C`) tính
  là 1 lần nhấn. Nội dung người dùng tự gõ (từ khóa, câu cần viết lại, dữ liệu form) không tính.
- Cửa sổ MUST đóng ngay sau khi dán kết quả. `Esc` MUST đóng cửa sổ.
- Hotkey mặc định MUST cho người dùng đổi được.
- Spec của mỗi tính năng MUST liệt kê chuỗi phím cho từng việc.

**Lý do**: App chỉ có giá trị khi nhanh hơn và ít đứt mạch hơn việc mở trình duyệt.

### II. Privacy & Local-Only
- Dữ liệu người dùng (glossary, lịch sử, cài đặt, log) MUST chỉ lưu cục bộ. Không đồng bộ
  đám mây.
- App MUST NOT có telemetry, analytics hay tự động gửi báo cáo lỗi. Log đo chỉ số MUST nằm
  trên máy người dùng.
- Nội dung người dùng MUST chỉ rời máy trong yêu cầu gửi tới nhà cung cấp LLM mà người dùng
  đã cấu hình. Mọi kết nối mạng đi ra khác MUST được nêu và biện minh trong plan, và MUST NOT
  mang theo dữ liệu người dùng.
- API key MUST lưu trong keychain của hệ điều hành (macOS Keychain, Windows Credential
  Manager, Secret Service trên Linux). MUST NOT lưu plain text trong file, cơ sở dữ liệu hay
  log. Khi keychain không dùng được, app MUST báo lỗi, không được lùi về lưu plain text.
- MUST có chế độ "không lưu lịch sử" bật/tắt nhanh. Khi bật, đầu vào và đầu ra MUST NOT được
  ghi xuống đĩa, kể cả qua log.
- App SHOULD che email, số điện thoại và chuỗi giống API key trước khi gửi lên LLM.

**Lý do**: Nhiều hợp đồng với khách hàng Nhật có điều khoản NDA về thông tin dự án.

### III. Performance Budget (bắt buộc)
Các ngưỡng sau là tiêu chí chấp nhận, không phải mục tiêu phấn đấu:

| Chỉ số | Ngưỡng |
| --- | --- |
| Mở launcher, tính từ lúc nhấn hotkey | < 150 ms |
| Token đầu tiên của kết quả LLM | < 1,5 s (p90) |
| RAM khi chạy nền | < 120 MB |
| Dung lượng bản cài | < 30 MB |
| Fuzzy search sau mỗi phím gõ, 7.000 mục | < 30 ms |

- Mỗi ngưỡng MUST đạt trên cả ba hệ điều hành ở Nguyên tắc IV.
- Thời gian mở launcher và token đầu tiên MUST được đánh giá bằng cảm quan khi dùng thật,
  không bắt buộc đo số liệu hay benchmark tự động. Người dùng cảm thấy chậm thì coi là không
  đạt.
- Mỗi ngưỡng còn lại MUST có cách đo lặp lại được, ghi rõ máy đo, số mẫu và cách tính.
- Thay đổi làm vượt ngưỡng MUST NOT được merge hay phát hành. Muốn nới ngưỡng phải sửa
  constitution.
- Kết quả LLM MUST hiển thị dạng streaming.
- Fuzzy search MUST chạy trên chỉ mục trong bộ nhớ, không truy vấn cơ sở dữ liệu theo từng
  phím gõ.

**Lý do**: Độ trễ cao làm mất lợi thế của launcher.

### IV. Đa nền tảng ngang hàng
- macOS 13+, Ubuntu 24+ và Windows 10+ MUST được hỗ trợ ngang nhau. Không hệ nào là hạng hai.
- Một tính năng chỉ được coi là xong khi đã chạy và được kiểm chứng trên cả ba. Mỗi bản phát
  hành MUST có bản cài cho cả ba.
- Code riêng theo nền tảng (hotkey, clipboard, auto-paste, keychain) MUST gom ở một chỗ,
  tách khỏi logic chung.
- Khi hệ điều hành hoặc môi trường desktop chặn một khả năng (ví dụ thiếu quyền
  Accessibility, giới hạn của Wayland), app MUST báo rõ và có phương án dự phòng dùng được
  bằng bàn phím (ví dụ chỉ copy). Giới hạn này MUST được ghi trong tài liệu.

**Lý do**: Lỗi theo nền tảng phát hiện muộn tốn công sửa hơn nhiều.

### V. Lớp provider LLM trừu tượng
- Mọi lời gọi LLM MUST đi qua một interface provider chung. Logic tính năng và UI MUST NOT
  gọi trực tiếp SDK hay API của một nhà cung cấp.
- Người dùng MUST đổi được model trong cài đặt mà không phải sửa code. Cấu hình SHOULD cho
  chọn model riêng cho dịch và cho viết lại.
- Interface MUST hỗ trợ streaming và trả về lỗi phân loại được. Lỗi API MUST hiển thị rõ
  nguyên nhân, cho phép thử lại hoặc đổi model.
- Interface chỉ chứa những gì tính năng hiện tại cần (xem Nguyên tắc VII). Chỉ thêm adapter
  khi thật sự dùng. Một provider giả phục vụ test là hợp lệ.

**Lý do**: Nhà cung cấp có thể đổi giá, API hoặc chính sách dữ liệu.

### VI. Glossary Fidelity (không thỏa hiệp)
- Khi thuật ngữ trong glossary xuất hiện ở văn bản nguồn, đầu ra MUST dùng đúng 100% thuật
  ngữ đích đã khai báo. Mục có cờ "không dịch" MUST được giữ nguyên.
- Khi trùng thuật ngữ, mục của glossary dự án MUST được ưu tiên hơn từ điển dùng chung.
- Vì đầu ra LLM không tất định, app MUST kiểm tra thuật ngữ trên kết quả. Kết quả vi phạm
  MUST được cảnh báo rõ và MUST NOT được tự dán như một kết quả đạt.
- MUST có test tự động ở hai tầng:
  1. Test tất định với provider giả: so khớp thuật ngữ, thứ tự ưu tiên, đưa vào prompt, phát
     hiện vi phạm. Chạy trong mọi lần chạy test.
  2. Bộ ca kiểm chứng chạy với model thật, yêu cầu đạt 100%. MUST chạy trước mỗi bản phát
     hành và khi đổi prompt, model mặc định hoặc provider. Chỉ dùng dữ liệu giả, không dùng
     dữ liệu khách hàng.
- Lỗi glossary tìm được khi dùng thật MUST được thêm thành ca test trước khi sửa.

**Lý do**: Giữ đúng thuật ngữ dự án là điểm khác biệt so với công cụ dịch thông thường.

### VII. Đơn giản
- Dự án do một người làm. Giải pháp đơn giản nhất đáp ứng được spec MUST được ưu tiên.
- Mỗi dependency mới MUST có lý do ghi trong plan: vì sao không dùng được thư viện chuẩn,
  nền tảng hoặc dependency sẵn có, và ảnh hưởng tới dung lượng bản cài, RAM, thời gian mở.
- MUST NOT thêm abstraction cho nhu cầu giả định. Chỉ trừu tượng hóa khi đã có ít nhất hai
  chỗ dùng thật. Ngoại lệ: lớp provider LLM (Nguyên tắc V) và interface phụ thuộc hệ điều hành
  (Nguyên tắc VIII).
- Tính năng ngoài phạm vi phiên bản đang làm MUST NOT được xây trước.

**Lý do**: Mỗi dependency và lớp trừu tượng là chi phí bảo trì đổ lên một người.

### VIII. Chất lượng code
- Lõi nghiệp vụ (dịch, viết lại, glossary, fuzzy search, chuẩn hóa văn bản, nhận diện ngôn
  ngữ) MUST tách khỏi UI và khỏi API hệ điều hành. Lõi MUST chạy và test được mà không cần
  mở cửa sổ, không cần clipboard thật, không cần mạng.
- Mọi phần phụ thuộc hệ điều hành (hotkey, clipboard, auto-paste, keychain, quyền
  Accessibility) MUST nằm sau một interface chung, mỗi hệ điều hành một implementation.
  Code kiểm tra hệ điều hành MUST NOT rải khắp codebase.
- Linter và formatter MUST chạy trong CI. Code không qua lint MUST NOT được merge.
- Lỗi MUST NOT bị bỏ qua im lặng. Mọi lỗi từ LLM, mạng, keychain và clipboard MUST được
  phân loại và đưa về một kiểu lỗi chung để UI hiển thị đúng nguyên nhân (PRD mục 6).
- Log MUST NOT chứa nội dung clipboard, đầu vào hoặc đầu ra LLM, hay API key. Log MUST chỉ
  chứa metadata (lệnh, thời gian, độ dài, mã lỗi).
- Hàm SHOULD ngắn và chỉ có một trách nhiệm. Tên hàm và tên biến SHOULD bằng tiếng Anh.
  Comment SHOULD giải thích "tại sao", không lặp lại "làm gì".

**Lý do**: Lõi tách rời thì test nhanh và ổn định trên mọi máy. Lỗi được phân loại giúp người
dùng biết cần làm gì, còn log chỉ có metadata thì không làm lộ dữ liệu dự án.

### IX. Testing
- Test cho logic lõi MUST được viết trước hoặc cùng lúc với code. Tiêu chí chấp nhận trong
  spec MUST được chuyển thành test tự động khi có thể.
- Phần dùng LLM MUST được test ở 3 tầng:
  1. Unit test dùng provider giả trả về kết quả cố định, chạy trong mọi CI build.
  2. Test prompt được dựng đúng: đúng mục glossary, đúng văn phong, đúng ngôn ngữ đích.
  3. Bộ eval với LLM thật trên tập câu mẫu cố định (JA↔VI, JA↔EN, đủ 3 mức văn phong),
     chạy thủ công hoặc theo lịch, MUST NOT chặn CI. Kết quả eval MUST được lưu để so sánh
     giữa các lần đổi prompt hoặc model. Việc không chặn CI không thay đổi cổng phát hành
     của Nguyên tắc VI.
- Glossary fidelity MUST được kiểm chứng tự động: với tập câu mẫu có thuật ngữ glossary,
  đầu ra MUST chứa đúng 100% thuật ngữ đã khai báo, kể cả mục có cờ "không dịch".
- Các tiêu chí chấp nhận của fuzzy search trong PRD (không dấu, romaji, sai chính tả, ưu
  tiên mục dự án) MUST có test.
- Fuzzy search và dung lượng bản cài MUST có benchmark tự động. CI MUST báo lỗi khi vượt
  ngưỡng. Các performance budget còn lại được kiểm tra theo Nguyên tắc III.
- Tạm thời, bộ eval không cần đo thời gian phản hồi của LLM.
- CI MUST chạy trên cả macOS, Ubuntu 24+ và Windows.
- Logic lõi SHOULD đạt tối thiểu 80% coverage. Code UI không đặt chỉ tiêu coverage; UI được
  kiểm bằng checklist thủ công theo các trạng thái trong PRD mục 5.

**Lý do**: Đầu ra LLM không tất định, nên cần tách phần kiểm tra được trong mọi build khỏi
phần đánh giá chất lượng với model thật.

### X. Khả năng bảo trì
- Prompt LLM MUST lưu thành file riêng có version, MUST NOT viết cứng trong code. Mỗi lần
  đổi prompt MUST chạy lại bộ eval và ghi kết quả vào mô tả PR.
- Cấu trúc dữ liệu lưu cục bộ (glossary, cài đặt, lịch sử) MUST có số phiên bản schema và
  migration. Nâng cấp app MUST NOT làm mất dữ liệu người dùng.
- Khi thêm dependency, plan.md MUST ghi lý do, và MUST kiểm tra ảnh hưởng đến ngưỡng dung
  lượng bản cài và RAM.
- Quyết định kiến trúc quan trọng (framework, provider LLM, cách lưu dữ liệu) MUST được ghi
  thành ADR ngắn trong `docs/adr/`.
- Mỗi feature SHOULD là một branch và một PR. Commit SHOULD theo Conventional Commits.
- Khi spec thay đổi, SHOULD sửa spec.md trước rồi mới sửa code. Nếu thay đổi ảnh hưởng phạm
  vi sản phẩm, SHOULD cập nhật `docs/prd/PRD.md`.

**Lý do**: Dự án do một người làm ngoài giờ. Prompt, dữ liệu và quyết định phải truy lại được
khi quay lại sau một thời gian.

## Ràng buộc sản phẩm

- App MUST có trạng thái hiển thị rõ cho: clipboard trống, clipboard không phải văn bản, mất
  mạng, lỗi API hoặc hết quota, đầu vào quá dài, đang streaming.
- App MUST cho đặt hạn mức chi phí API hằng tháng và cảnh báo khi đạt 80%. Ước tính chi phí
  dựa trên mức 60 lần dùng mỗi ngày.
- Trước khi dùng dữ liệu thật, người dùng cần kiểm tra chính sách của công ty và khách hàng.
  Tài liệu của app MUST nêu cảnh báo này. SHOULD chọn nhà cung cấp cam kết không dùng dữ liệu
  API để huấn luyện.

## Quy trình phát triển & cổng chất lượng

- Plan của mỗi tính năng MUST có mục Constitution Check đối chiếu từng nguyên tắc I–X,
  trước khi thiết kế và sau khi thiết kế xong.
- Trước khi merge: test tự động MUST pass; thay đổi ảnh hưởng hiệu năng MUST được kiểm
  tra lại theo Nguyên tắc III.
- Trước khi phát hành, trên cả ba hệ điều hành: kiểm tra đủ performance budget theo
  Nguyên tắc III, kiểm tra luồng bàn phím và chạy bộ ca glossary với model thật.
- Trong `frontend/`, MUST dùng bun và chạy test bằng `bun run test` (xem `CLAUDE.md`).

## Governance

- Constitution này được ưu tiên hơn mọi quy ước khác của dự án. Spec, plan và task MUST tuân
  theo. Khi mâu thuẫn với PRD, constitution thắng và PRD cần được cập nhật.
- Sửa đổi: ghi rõ nội dung và lý do, nêu tác động tới spec, plan và code hiện có, được chủ dự
  án duyệt, rồi commit.
- Đánh phiên bản theo semantic versioning: MAJOR khi bỏ hoặc định nghĩa lại nguyên tắc theo
  cách không tương thích; MINOR khi thêm nguyên tắc, mục hoặc mở rộng đáng kể; PATCH khi chỉ
  làm rõ câu chữ.
- Tuân thủ được kiểm tra ở Constitution Check và khi review trước khi merge. Khi không làm theo
  một quy tắc SHOULD, plan MUST ghi lý do. Quy tắc MUST và MUST NOT chỉ có ngoại lệ khi
  constitution đã được sửa.

**Version**: 1.1.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
