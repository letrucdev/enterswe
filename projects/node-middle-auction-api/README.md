# Auction API (NestJS)

Dự án thực hành level Middle của mảng Node.js: API đấu giá trực tuyến với đặt cọc, giá cập nhật ngay cho người đang xem, và việc hẹn giờ. Chạy được nhiều server cùng lúc.

## Yêu cầu

Node.js 26 trở lên, Docker.

## Chạy

```bash
docker compose up -d --wait
npm ci
cp .env.example .env
npm start
```

Trước khi chạy `npm start`, mở `.env` và điền `AUCTION_WEBHOOK_SECRET`, tạo bằng `node -e "console.log(crypto.randomBytes(32).toString('hex'))"`.

Keycloak cần khoảng nửa phút để khởi động. Ứng dụng tự chạy migration và tạo topic Kafka.

Mở http://localhost:8080 để thử trên trang HTML. Bốn tài khoản có sẵn, mật khẩu giống tên: `ban` để tạo phiên, `lan` và `minh` để trả giá, `quantri` có vai trò `ADMIN`. Dùng hai trình duyệt để thấy giá đổi ở cả hai bên. Các tài khoản này chỉ dành cho máy của bạn.

Trong `.env` có sẵn `AUCTION_FAKE_PAYMENTS=true`: một cổng thanh toán giả nhận mọi khoản tiền, chỉ cần bấm "Trả tiền".

Khi đang viết code, mở hai terminal: `npm run build:watch` và `npm run dev`.

Nếu cổng 8080 đã có chương trình khác dùng, đổi `PORT` trong `.env` và địa chỉ của client `auction-web` trong `docker/keycloak/realm.json`, rồi chạy `docker compose up -d --force-recreate keycloak`.

## Xem trace và metric

```bash
docker compose --profile observability up -d
```

Bỏ dấu `#` trước `OTEL_EXPORTER_OTLP_ENDPOINT` trong `.env` rồi chạy lại ứng dụng. Grafana ở http://localhost:3000, tài khoản `admin`, mật khẩu `admin`. Lấy `trace_id` trong log để tìm trace trong Tempo.

## Kiểm thử

```bash
npm test                    # unit test, không cần Docker
npm run test:integration    # Testcontainers tự tạo PostgreSQL, Redis và Kafka
npm run verify              # lint, kiểm tra kiểu, mọi test và build
```

Một file test dừng hẳn Redis và Kafka rồi bật lại, nên cả bộ mất vài phút.

## Đo tải

Cần [k6](https://k6.io). Kịch bản tự tạo token, nên ứng dụng phải tin issuer của nó thay cho Keycloak. Chạy theo thứ tự, lệnh đầu và lệnh thứ hai để nguyên trong terminal của chúng:

```bash
OIDC_ISSUER=http://localhost:9100/realms/auction npm start
node --env-file=.env load/seed.mjs      # đợi dòng "Ready", để nguyên
k6 run load/bidding.js                  # 200 request đọc và 50 lượt trả giá mỗi giây
node load/watchers.mjs                  # 1.000 người cùng theo dõi một phiên
```

Biến đặt ở đầu lệnh như trên dùng cho Git Bash, macOS và Linux. Trong PowerShell, đặt từng biến trước rồi mới chạy lệnh, ví dụ `$env:OIDC_ISSUER = "http://localhost:9100/realms/auction"`.

Mỗi lần chạy `seed.mjs` là một bộ khóa mới, nên khởi động lại ứng dụng trước khi chạy lại nó.

## Tài liệu đặc tả

- `specs/001-auctions/spec.md`: yêu cầu, quy tắc nghiệp vụ, tiêu chí nghiệm thu
- `specs/001-auctions/plan.md`: công nghệ và quyết định thiết kế
- `specs/001-auctions/tasks.md`: danh sách việc theo thứ tự
- `specs/001-auctions/openapi.yaml`: hợp đồng API
- `specs/001-auctions/realtime.md`: hợp đồng của kênh thời gian thực
