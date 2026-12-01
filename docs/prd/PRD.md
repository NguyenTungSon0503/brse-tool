# PRD – BrSE Toolkit (Raycast-style app cho BrSE)

Oct 12, 2026 · @Son Nguyen

## 1. Tổng quan

BrSE Toolkit là app desktop dạng launcher (giống Raycast), gọi bằng một hotkey toàn cục. App giúp BrSE dịch và viết lại câu Nhật ↔ Việt, Nhật ↔ Anh ngay từ clipboard trong dưới 3 giây, không phải chuyển qua trình duyệt.

**Bối cảnh.** Một BrSE thường xử lý 30–80 tin nhắn và email tiếng Nhật mỗi ngày qua Slack, Teams, Backlog và email. Quy trình hiện tại gồm copy, mở tab Google Translate, DeepL hoặc ChatGPT, dán, chờ kết quả, chỉnh lại kính ngữ rồi copy ngược về. Mỗi lần mất khoảng 30–90 giây và dễ làm đứt mạch làm việc.

**Vấn đề cần giải quyết**

- Công cụ dịch thông thường không hiểu bối cảnh IT và không giữ đúng thuật ngữ của dự án.
- Bản dịch máy thường sai mức độ kính ngữ: quá suồng sã với khách hàng hoặc quá cứng khi chat nội bộ.
- Việc chuyển ngữ cảnh liên tục giữa các app làm giảm năng suất.
- Prompt dán vào ChatGPT phải viết lại từ đầu mỗi lần, kết quả không ổn định.

**Mục tiêu MVP**

1. Rút thời gian dịch hoặc viết lại một đoạn từ khoảng 60 giây xuống dưới 10 giây, tính từ lúc nhấn hotkey đến khi dán kết quả.
2. Kết quả dùng được ngay, không phải sửa, ở ít nhất 80% số lần dùng (người dùng tự đánh giá).
3. Thuật ngữ trong glossary được giữ đúng 100% trong bản dịch.

**Non-goals (ngoài phạm vi MVP)**

- Không hỗ trợ nhiều người dùng, đồng bộ đám mây hoặc chia sẻ glossary trong team.
- Không dịch file tài liệu lớn (Excel spec, PDF) trong MVP.
- Không tích hợp trực tiếp vào API của Slack hay Teams; app chỉ làm việc qua clipboard.
- Không dùng local LLM.

## 2. Persona và user stories

**Persona chính: BrSE tầm trung.** 28–35 tuổi, tiếng Nhật N2–N1, làm cầu nối giữa khách hàng Nhật và team dev Việt Nam. Mỗi ngày dành 40–60% thời gian cho giao tiếp: trả lời khách hàng, dịch spec và Q&A cho dev, viết báo cáo tiến độ. Điểm đau lớn nhất là viết kính ngữ cho đúng mức khi gấp, và giữ thuật ngữ nhất quán giữa các tài liệu.

| ID | Là BrSE, tôi muốn… | Để… | Ưu tiên |
| --- | --- | --- | --- |
| US-01 | copy một đoạn tiếng Nhật rồi nhấn hotkey để xem bản dịch tiếng Việt ngay | hiểu nhanh tin nhắn của khách hàng | Must |
| US-02 | viết ý bằng tiếng Việt rồi nhận câu tiếng Nhật đúng kính ngữ cho email khách hàng | gửi được ngay, không phải sửa | Must |
| US-03 | viết lại câu tiếng Nhật mình đã viết theo mức keigo, teineigo hoặc casual | phù hợp người nhận (khách hàng, PM phía Nhật, đồng nghiệp) | Must |
| US-04 | khai báo thuật ngữ dự án (tên màn hình, tên chức năng, tên khách hàng) | bản dịch luôn dùng đúng từ đã thống nhất | Must |
| US-05 | chọn template 報告, 連絡, 相談, xin lỗi, nhắc deadline | soạn email phổ biến trong 1 phút | Should |
| US-06 | kiểm tra câu tiếng Nhật trước khi gửi | phát hiện lỗi ngữ pháp, câu mơ hồ hoặc thiếu lịch sự | Should |
| US-07 | xem lại và tìm kiếm các lần dịch trước | tái sử dụng câu hay | Should |
| US-08 | dịch spec hoặc Q&A tiếng Nhật thành tiếng Việt có giải thích thuật ngữ | dev hiểu yêu cầu đúng | Could |
| US-09 | chuyển ghi chú cuộc họp thô thành 議事録 chuẩn | tiết kiệm 20–30 phút sau mỗi buổi họp | Could |
| US-10 | tra nhanh một thuật ngữ trong glossary dự án hoặc từ điển dùng chung dù gõ không dấu, gõ romaji hay sai chính tả | dùng đúng từ đã thống nhất khi tự viết, không phải mở file Excel | Must |

## 3. Phạm vi tính năng và roadmap

MVP (v0.1) tập trung vào 5 tính năng Must: dịch clipboard, viết lại câu, chọn văn phong, glossary và tra từ điển (fuzzy search). Các tính năng còn lại đưa vào v0.2 và v0.3 sau khi đã dùng thật 2–4 tuần.

| Mã | Tính năng | MoSCoW | Phiên bản | User story |
| --- | --- | --- | --- | --- |
| F-01 | Dịch từ clipboard (JA↔VI, JA↔EN), tự nhận diện ngôn ngữ | Must | v0.1 | US-01 |
| F-02 | Viết lại câu theo bối cảnh (email khách hàng, chat nội bộ, báo cáo) | Must | v0.1 | US-02 |
| F-03 | Chọn văn phong: 尊敬語/謙譲語, 丁寧語, casual | Must | v0.1 | US-03 |
| F-04 | Glossary cá nhân theo dự án | Must | v0.1 | US-04 |
| F-05 | Launcher, hotkey toàn cục, tự dán kết quả | Must | v0.1 | Tất cả |
| F-14 | Tra từ điển bằng fuzzy search (glossary dự án + từ điển dùng chung) | Must | v0.1 | US-10 |
| F-06 | Thư viện template 報連相 và email mẫu | Should | v0.2 | US-05 |
| F-07 | Kiểm tra trước khi gửi (ngữ pháp, độ lịch sự, câu mơ hồ) | Should | v0.2 | US-06 |
| F-08 | Lịch sử và yêu thích, tìm kiếm toàn văn | Should | v0.2 | US-07 |
| F-09 | Custom command: người dùng tự định nghĩa prompt và gán hotkey | Should | v0.2 | — |
| F-10 | Dịch spec/Q&A có chú giải thuật ngữ cho dev | Could | v0.3 | US-08 |
| F-11 | Ghi chú cuộc họp thành 議事録 | Could | v0.3 | US-09 |
| F-12 | Tạo Q&A list (質問票) từ đoạn spec | Could | v0.3 | — |
| F-13 | So sánh hai phiên bản spec, tóm tắt điểm thay đổi | Won't (lần này) | — | — |

**Tiến độ dự kiến** (một người làm ngoài giờ): v0.1 sau 4 tuần, v0.2 sau thêm 3 tuần, v0.3 sau thêm 3 tuần. Điều kiện chuyển sang v0.2 là đạt được mục tiêu 1 và 2 ở phần Tổng quan sau 2 tuần dùng thật.

## 4. Đặc tả tính năng

### F-01 Dịch từ clipboard

App đọc nội dung clipboard khi người dùng mở launcher, tự nhận diện ngôn ngữ nguồn và dịch sang ngôn ngữ đích mặc định.

- Quy tắc ngôn ngữ đích: nguồn JA → VI (mặc định, đổi được sang EN); nguồn VI → JA; nguồn EN → JA.
- Nhận diện ngôn ngữ bằng heuristic ký tự (kana/kanji, dấu tiếng Việt), không tốn lượt gọi API. Văn bản trộn nhiều ngôn ngữ thì lấy ngôn ngữ chiếm đa số.
- Kết quả hiển thị dạng streaming. Token đầu tiên phải xuất hiện trong dưới 1,5 giây.
- Phím tắt trong kết quả: `Enter` copy và dán vào app trước đó, `Cmd/Ctrl+C` chỉ copy, `Tab` đổi ngôn ngữ đích, `Cmd/Ctrl+R` dịch lại.
- Giới hạn đầu vào là 4.000 ký tự. Nếu dài hơn, app cảnh báo và cho phép cắt ngắn.
- Tiêu chí chấp nhận: thuật ngữ trong glossary xuất hiện đúng trong bản dịch; giữ nguyên định dạng xuống dòng, bullet, code block và URL.

### F-02 Viết lại câu theo bối cảnh

Người dùng nhập hoặc copy một ý (tiếng Việt hoặc tiếng Nhật thô), chọn bối cảnh, và nhận về câu tiếng Nhật hoàn chỉnh.

| Bối cảnh | Người nhận | Văn phong mặc định | Đặc điểm đầu ra |
| --- | --- | --- | --- |
| Email khách hàng | Khách hàng Nhật | 尊敬語/謙譲語 | Có lời chào mở đầu, kết thúc bằng よろしくお願いいたします |
| Chat với khách hàng | PM hoặc kỹ sư phía Nhật | 丁寧語 | Ngắn gọn, không có lời chào dài |
| Chat nội bộ | Đồng nghiệp người Nhật | Casual lịch sự | Tự nhiên, ngắn |
| Báo cáo | Cấp trên, khách hàng | 丁寧語, thể である nếu là tài liệu | Có cấu trúc: kết luận, chi tiết, bước tiếp theo |

- Trả về 1 phương án chính và tối đa 2 phương án thay thế (ngắn hơn hoặc mềm hơn).
- Mỗi phương án kèm 1 dòng dịch ngược sang tiếng Việt để người dùng kiểm tra ý nghĩa.

### F-03 Chọn văn phong

Đây là bộ chọn 3 mức áp dụng cho F-01 (khi dịch sang JA) và F-02. Người dùng chuyển mức bằng phím `1`, `2`, `3` ngay trong màn hình kết quả, và app tạo lại kết quả. App nhớ mức đã chọn gần nhất cho mỗi bối cảnh.

### F-04 Glossary dự án và từ điển dùng chung

- Mỗi dự án có một glossary riêng; tại một thời điểm có 1 dự án đang hoạt động, đổi bằng lệnh `Switch project`.
- Mỗi mục gồm: thuật ngữ JA, thuật ngữ VI, thuật ngữ EN, cách đọc kana (tùy chọn, dùng cho F-14), ghi chú (tùy chọn), cờ "không dịch" (giữ nguyên, ví dụ tên sản phẩm).
- Import và export bằng CSV để dùng lại glossary có sẵn trong Excel.
- Khi gửi yêu cầu lên LLM, app chỉ đưa vào prompt các mục glossary xuất hiện trong văn bản (so khớp chuỗi), để tiết kiệm token.
- Từ điển dùng chung: một glossary cục bộ áp dụng cho mọi dự án, chứa thuật ngữ IT phổ biến (仕様書, 結合テスト, 不具合…). Cùng cấu trúc mục và cùng cách import/export CSV như glossary dự án.
- Một thuật ngữ có ở cả hai nơi thì mục của dự án được ưu tiên, cả khi đưa vào prompt lẫn khi hiển thị kết quả tìm kiếm.
- Giới hạn MVP: 2.000 mục mỗi dự án, 5.000 mục cho từ điển dùng chung.

### F-14 Tra từ điển (fuzzy search)

Người dùng gõ từ khóa gần đúng và thấy ngay các mục khớp trong glossary dự án đang hoạt động và từ điển dùng chung, kể cả khi gõ không dấu, gõ romaji hoặc sai chính tả.

- Mở bằng `Alt+D` hoặc lệnh `Search dictionary` trong launcher. Kết quả cập nhật theo từng phím gõ, tối đa 20 dòng.
- Phạm vi: Tất cả (mặc định), Dự án, Dùng chung; đổi bằng `Tab`. Mỗi dòng có nhãn nguồn (tên dự án hoặc "Chung").
- Tìm trên các trường JA, cách đọc, VI, EN và ghi chú.
- Chuẩn hóa cả từ khóa lẫn dữ liệu trước khi so khớp:
  - Tiếng Việt: bỏ dấu, `đ` → `d`, chữ thường.
  - Tiếng Nhật: hiragana ↔ katakana, full-width ↔ half-width; từ khóa romaji được chuyển sang kana để khớp cách đọc.
  - Tiếng Anh: chữ thường, bỏ gạch nối và khoảng trắng thừa.
- Xếp hạng: khớp chính xác > khớp tiền tố > chứa chuỗi > khớp mờ (chuỗi con không liền nhau, hoặc sai tối đa 1 ký tự với từ khóa ≤ 5 ký tự, 2 ký tự nếu dài hơn). Điểm bằng nhau thì mục dự án đứng trước. Ký tự khớp được tô đậm.
- Thao tác: `Enter` dán thuật ngữ theo ngôn ngữ đích hiện tại (mặc định JA); `Cmd/Ctrl+1/2/3` copy cột JA/VI/EN; `Cmd/Ctrl+E` sửa mục; không có kết quả thì `Enter` mở form thêm mục mới với từ khóa đã gõ.
- Cài đặt: chỉ mục tìm kiếm giữ trong bộ nhớ của app (nạp khi mở app, cập nhật khi thêm/sửa/xóa mục hoặc đổi dự án), không truy vấn cơ sở dữ liệu theo từng phím gõ.

Tiêu chí chấp nhận:

- `dang nhap` tìm thấy mục "đăng nhập / ログイン".
- `shiyousho` hoặc `しようしょ` tìm thấy 仕様書 (khi mục có cách đọc).
- `loign` tìm thấy "login".
- Thuật ngữ có ở cả hai nơi: mục dự án đứng trên mục dùng chung.

### F-06 Template (v0.2)

Template có sẵn: 進捗報告, 障害報告, 仕様確認の質問, 納期遅延のお詫び, リマインド, 会議日程調整. Người dùng điền các biến (tên khách hàng, ngày, nội dung chính) bằng tiếng Việt, app sinh email tiếng Nhật hoàn chỉnh. Người dùng có thể tạo và sửa template của mình.

### F-07 Kiểm tra trước khi gửi (v0.2)

App phân tích câu tiếng Nhật trong clipboard và trả về danh sách vấn đề theo 3 nhóm: lỗi ngữ pháp và chính tả, mức kính ngữ không nhất quán hoặc không phù hợp người nhận, câu mơ hồ có thể gây hiểu lầm (ví dụ thiếu chủ ngữ, thiếu deadline cụ thể). Mỗi vấn đề kèm đề xuất sửa, và có nút "Áp dụng tất cả".

### F-08 Lịch sử (v0.2)

Lưu cục bộ 1.000 lần dùng gần nhất, gồm đầu vào, đầu ra, lệnh và thời gian. Hỗ trợ tìm kiếm toàn văn, đánh dấu yêu thích, và xóa toàn bộ chỉ với một lệnh.

### F-09 Custom command (v0.2)

Người dùng tự tạo lệnh gồm: tên, prompt (có biến `{clipboard}`, `{glossary}`, `{tone}`), ngôn ngữ đầu ra, hotkey riêng tùy chọn. Ví dụ: "Tóm tắt ticket Backlog thành 3 dòng tiếng Việt".

## 5. Trải nghiệm người dùng

Nguyên tắc: thao tác hoàn toàn bằng bàn phím, mỗi việc cần tối đa 3 phím, cửa sổ biến mất ngay sau khi dán kết quả.

**Hotkey mặc định** (người dùng đổi được)

| Hotkey | Hành động |
| --- | --- |
| `Alt+Space` | Mở launcher, ô tìm lệnh đã có sẵn nội dung clipboard |
| `Alt+T` | Dịch clipboard ngay, bỏ qua bước chọn lệnh |
| `Alt+R` | Viết lại clipboard theo bối cảnh dùng gần nhất |
| `Alt+K` | Kiểm tra trước khi gửi (v0.2) |
| Alt+D | Tra từ điển (F-14); ô tìm có sẵn nội dung clipboard nếu là một từ ngắn |
| `Esc` | Đóng cửa sổ |

**Luồng chính: dịch tin nhắn khách hàng rồi trả lời**

1. Người dùng bôi đen và copy tin nhắn tiếng Nhật trong Slack.
2. Nhấn `Alt+T`. Cửa sổ nổi xuất hiện giữa màn hình, bản dịch tiếng Việt chạy dạng streaming.
3. Đọc xong, người dùng gõ ý trả lời bằng tiếng Việt vào ô nhập và nhấn `Alt+R`.
4. App sinh câu tiếng Nhật theo bối cảnh "Chat với khách hàng". Người dùng nhấn `2` nếu muốn đổi văn phong.
5. Nhấn `Enter`. App copy kết quả, đóng cửa sổ, đưa focus về Slack và tự dán.

**Bố cục cửa sổ launcher** (rộng 720 px): ô nhập lệnh ở trên cùng; dưới đó là danh sách lệnh (khi đang chọn lệnh) hoặc khung kết quả (khi đã chạy lệnh); thanh dưới cùng hiển thị dự án đang hoạt động, văn phong, và gợi ý phím tắt.

**Trạng thái cần thiết kế:** clipboard trống, clipboard không phải văn bản (ảnh, file), mất mạng, lỗi API hoặc hết quota, đầu vào quá dài, đang streaming.

## 6. Yêu cầu phi chức năng

| Nhóm | Yêu cầu | Ngưỡng |
| --- | --- | --- |
| Hiệu năng | Thời gian mở launcher từ khi nhấn hotkey | < 150 ms |
| Hiệu năng | Token đầu tiên của kết quả LLM | < 1,5 giây (p90) |
| Hiệu năng | RAM khi chạy nền | < 120 MB |
| Hiệu năng | Dung lượng bản cài | < 30 MB |
| Hiệu năng | Thời gian trả kết quả fuzzy search sau mỗi phím gõ (7.000 mục) | < 30 ms |
| Bảo mật | API key lưu trong keychain của hệ điều hành, không lưu dạng plain text | Bắt buộc |
| Bảo mật | Dữ liệu (glossary, lịch sử) chỉ lưu cục bộ, không có telemetry | Bắt buộc |
| Bảo mật | Chế độ "không lưu lịch sử" bật/tắt nhanh cho nội dung nhạy cảm | Bắt buộc |
| Bảo mật | Tự che (mask) email, số điện thoại, chuỗi giống API key trước khi gửi lên LLM | Should |
| Chi phí | Chi phí API ước tính ở mức 60 lần dùng/ngày | Đặt hạn mức tháng, cảnh báo khi đạt 80% |
| Độ tin cậy | Lỗi API hiển thị rõ nguyên nhân, cho phép thử lại hoặc đổi model | Bắt buộc |
| Tương thích | macOS 13+, Linux Ubuntu 24+ và Windows 10+, hỗ trợ ngang nhau | Bắt buộc |

**Lưu ý bảo mật quan trọng:** nhiều hợp đồng với khách hàng Nhật có điều khoản bảo mật (NDA) cấm đưa thông tin dự án lên dịch vụ bên ngoài. Trước khi dùng app với dữ liệu thật, người dùng cần kiểm tra chính sách của công ty và khách hàng. Nên chọn nhà cung cấp LLM có cam kết không dùng dữ liệu API để huấn luyện.

## 7. Chỉ số thành công, rủi ro và kế hoạch phát hành

**Chỉ số thành công** (đo bằng log cục bộ, đánh giá sau 2 tuần dùng thật)

| Chỉ số | Mục tiêu |
| --- | --- |
| Số lần dùng mỗi ngày làm việc | ≥ 20 |
| Tỷ lệ kết quả được dán ngay, không bấm dịch lại | ≥ 80% |
| Thời gian trung bình từ hotkey đến dán | < 10 giây |
| Chi phí API mỗi tháng | Nằm trong hạn mức đã đặt |

**Rủi ro và cách giảm thiểu**

| Rủi ro | Mức độ | Cách giảm thiểu |
| --- | --- | --- |
| Vi phạm NDA khi gửi dữ liệu khách hàng lên LLM | Cao | Kiểm tra chính sách trước; tự che dữ liệu nhạy cảm; chế độ không lưu lịch sử |
| LLM dịch sai nghĩa nhưng câu nghe tự nhiên | Cao | Luôn có dòng dịch ngược; nhắc người dùng đọc lại trước khi gửi email quan trọng |
| Độ trễ cao làm mất lợi thế so với mở trình duyệt | Trung bình | Streaming; dùng model nhanh cho dịch, model mạnh cho viết lại |
| Tự dán (auto-paste) không chạy ở một số app hoặc cần quyền Accessibility trên macOS | Trung bình | Hướng dẫn cấp quyền lần đầu; có phương án dự phòng là chỉ copy |
| Nhà cung cấp đổi giá hoặc API | Thấp | Lớp provider trừu tượng, đổi model trong phần cài đặt |

**Câu hỏi mở**

- [ ] Chọn nhà cung cấp LLM chính nào, và model nào cho tác vụ dịch so với viết lại?
- [ ] Công ty có cho phép dùng cloud LLM với dữ liệu dự án không?
- [x] Có cần hỗ trợ Linux không? Có: Ubuntu 24+, ngang với macOS và Windows.
- [ ] Có mở mã nguồn app không?

**Kế hoạch phát hành**

1. Tuần 1–2: dựng khung app, hotkey, launcher, đọc/ghi clipboard, gọi LLM với streaming.
2. Tuần 3: glossary dự án, từ điển dùng chung và fuzzy search, chọn văn phong, bối cảnh viết lại.
3. Tuần 4: hoàn thiện trạng thái lỗi, cài đặt, đóng gói bản cài cho macOS, Ubuntu và Windows; phát hành v0.1 để tự dùng.
4. Tuần 5–6: dùng thật, ghi lại các lần phải bấm dịch lại để chỉnh prompt.
5. Tuần 7–10: v0.2 (template, kiểm tra trước khi gửi, lịch sử, custom command), sau đó v0.3.
