# BrSE Toolkit — frontend

React 19, shadcn/ui (Radix), Tailwind CSS 4, Vite, TypeScript. Triển khai design system “BrSE Toolkit” (PRD v0.1: F-01 → F-05, F-14).

Dùng [bun](https://bun.sh) (1.4.3), không dùng npm; không cần cài Node.

```bash
bun install
bun run dev
bun run test     # Vitest. Đừng dùng `bun test`: đó là test runner riêng của bun.
bun run build    # typecheck + bản build trong dist/
```

Mở thẳng một màn hình bằng hash: `#launcher/commands|translate|rewrite|dictionary|states`, `#settings/ai|cost|keys|tone|glossary|permission`. Theme theo hệ thống; thêm `?theme=light` hoặc `?theme=dark` để ép.

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| `src/styles/tokens.css`, `src/index.css` | Token màu, bóng của design system và ánh xạ sang Tailwind / shadcn |
| `src/components/ui/` | Component shadcn/ui đã chỉnh theo token |
| `src/components/{launcher,settings,glossary}/` | Component riêng của BrSE Toolkit |
| `src/features/` | Màn hình Launcher và Cài đặt |
| `src/lib/` | Fuzzy search (F-14), CSV glossary |
| `src/data/mock.ts` | Dữ liệu giả lập |

## Chạy thật và giả lập

- **Chạy thật trong trình duyệt:** fuzzy search, thêm/sửa/xoá glossary, import/export CSV, copy vào clipboard, ghi phím tắt, điều hướng bàn phím.
- **Giả lập:** bản dịch và câu viết lại, streaming, trạng thái lỗi, kết nối AI, chi phí, quyền Accessibility, che dữ liệu nhạy cảm.
- **Chưa có:** backend Wails/Go. “Dán” mới chỉ copy, phím tắt chưa đăng ký toàn cục, dữ liệu và cài đặt mất khi tải lại trang.
