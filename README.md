# Spring Training

Site học Java Spring Boot theo level, làm bằng Fumadocs và Next.js.

```bash
pnpm install
pnpm dev        # http://localhost:3000/docs
pnpm build      # xuất site tĩnh vào out/
```

Mỗi lần push lên `main`, `.github/workflows/pages.yml` build và đưa site lên https://letrucdev.github.io/spring-training/. Repo cần bật Settings, Pages, Source: GitHub Actions một lần.

Cần Node.js 22 trở lên và pnpm. Trạng thái và việc tiếp theo nằm trong `HANDOFF.md`.
