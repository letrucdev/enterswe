# Backend Academy

Site học backend theo từng mảng, làm bằng Fumadocs và Next.js. Hiện có mảng Spring Boot và Spec Driven Development, các mảng khác đang soạn.

```bash
pnpm install
pnpm dev        # http://localhost:3000/docs
pnpm build      # build bản production
pnpm start      # chạy bản đã build
```

Ask AI cần `OPENROUTER_API_KEY` trong `.env.local`. Không có key thì phần còn lại của site vẫn chạy.

Site chạy trên Vercel. Các bước cài đặt nằm trong `HANDOFF.md`.

Cần Node.js 22 trở lên và pnpm. Trạng thái và việc tiếp theo nằm trong `HANDOFF.md`.

## Thêm một mảng

1. Tạo `content/docs/<mảng>/` có `index.mdx` và `meta.json` với `"root": true`.
2. Thêm thư mục đó vào `content/docs/meta.json`.
3. Đặt `href` cho mảng trong `src/lib/tracks.ts`. Menu, trang chủ, trang lộ trình và Ask AI đều đọc từ file này.
