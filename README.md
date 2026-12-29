# Enter SWE

Site học software engineering theo từng mảng, kèm blog và tin công nghệ, làm bằng Fumadocs và Next.js. Hiện có mảng Spring Boot và Spec Driven Development, các mảng khác đang soạn.

```bash
pnpm install
pnpm dev        # http://localhost:3000/docs
pnpm build      # build bản production
pnpm start      # chạy bản đã build
```

Ask AI đang tạm khóa bằng `askAiEnabled` trong `src/lib/shared.ts`. Khi mở lại, nó cần `OPENROUTER_API_KEY` trong `.env.local`. Không có key thì phần còn lại của site vẫn chạy.

Site chạy trên Vercel. Các bước cài đặt nằm trong `HANDOFF.md`.

Cần Node.js 22 trở lên và pnpm. Trạng thái và việc tiếp theo nằm trong `HANDOFF.md`.

## Viết một bài blog

Viết tiếng Anh trong `content/blog/<ten-bai>.mdx`, tên file là đường dẫn của bài. Bản dịch tiếng Việt cùng tên nằm trong `content/translations/vi/blog`:

```mdx
---
title: Tiêu đề
description: Một câu tóm tắt, hiện ở danh sách, RSS và ảnh chia sẻ.
date: 2026-12-28
tags: [Spring Boot]        # không bắt buộc
series: Tên chuỗi          # không bắt buộc, các bài cùng tên được nối với nhau
tracks: [spring-boot]      # không bắt buộc, id của mảng trong src/lib/tracks.ts
draft: true                # bỏ dòng này khi đăng
---
```

Bản nháp hiện ở máy và ở preview, không hiện ở production. Repo công khai nên file vẫn đọc được trên GitHub.

## Tiêu đề và mô tả của bài học

```yaml
title: "Bài 3: Đăng nhập bằng JWT"               # menu và đầu trang
seoTitle: JWT là gì? Đăng nhập bằng JWT với Spring Boot  # không bắt buộc, cho Google và link chia sẻ
description: Một câu có từ khóa người học hay tìm, 90 đến 160 ký tự, không trùng trang khác.
```

## Viết bài học

Bài viết bằng tiếng Anh trong `content/docs`, bản dịch tiếng Việt cùng đường dẫn trong `content/translations/vi/docs`. Cách viết nằm trong `.claude/skills/write-lesson/SKILL.md`, cách dịch trong `.claude/skills/translate-content/SKILL.md`. `pnpm translations status` liệt kê bản dịch thiếu và cũ. Kiểm tra một bài hoặc cả thư mục, `--links` thử thêm mọi link ra ngoài:

```bash
pnpm lessons:check --links content/docs/spring-boot/fresher
```

Nhãn tên file và path trên ô code tự sinh từ `<include>`, không cần viết `title`.

## Tin tức

Mỗi ngày một file tiếng Anh `content/news/<YYYY-MM-DD>.yaml`, tối đa bảy tin, và bản dịch tiếng Việt cùng tên trong `content/translations/vi/news`. Schema ở `src/lib/news.ts`, danh sách nguồn cho phép ở `src/lib/news-sources.ts`: sai một trong hai thì build báo lỗi. Cách chọn và viết tin nằm trong `.claude/skills/daily-news/SKILL.md`, lịch chạy hằng ngày cũng đọc file đó.

## Thêm một mảng

1. Tạo `content/docs/<mảng>/` có `index.mdx` và `meta.json` với `"root": true`.
2. Thêm thư mục đó vào `content/docs/meta.json`.
3. Đặt `href` cho mảng trong `src/lib/tracks.ts`. Menu, trang chủ, trang lộ trình và Ask AI đều đọc từ file này.
