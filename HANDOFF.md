# Bàn giao: Spring Training

Site học Java Spring Boot theo level, làm bằng Fumadocs. Đọc file này trước khi viết tiếp.

## 1. Yêu cầu của chủ dự án

- Site Fumadocs, chia level Fresher, Junior, Middle, Senior.
- Mỗi bài có: lý thuyết, cơ chế hoạt động kèm diagram, giải thích code, bài thực hành, gợi ý, lời giải.
- Diagram theo phong cách Visual Paradigm.
- Sau mỗi level có một dự án thực hành, kèm source code mẫu để đối chiếu và tài liệu đặc tả: use case, user flow, package, sequence, ERD và các diagram cần thiết khác.
- Quy trình hướng đến là Spec Driven Development, ưu tiên training theo hướng đó.
- Theme theo phong cách https://better-auth.com/docs/introduction.
- Dùng skill https://github.com/letrucdev/agent-skills (đã cài vào `.claude/skills` và `.agents/skills`).
- Không dùng tên của chủ dự án làm nhãn hoặc giá trị nhập, trừ khi được yêu cầu.

## 2. Quyết định đã chốt (không hỏi lại)

| Chủ đề | Quyết định |
|---|---|
| Phạm vi đợt này | Làm xong trọn Fresher, ba level sau chỉ có đề cương. Chờ duyệt rồi mới làm tiếp. |
| Dự án thực hành | Mỗi level một dự án riêng |
| Đăng nhập | Fresher chưa có, Junior dùng JWT, từ Middle dùng OIDC |
| Database | PostgreSQL, `snake_case`, thời gian là `timestamptz` theo UTC |
| Kiểm tra Java | Compile và chạy test trước khi giao |

Các mặc định mình đã nêu và chủ dự án không phản đối: nội dung tiếng Việt, giữ thuật ngữ tiếng Anh; Java 21, Maven, Spring Boot 4.x (đang dùng 4.2.1); theme tối là mặc định và có bản sáng; phân quyền theo role kết hợp kiểm tra chủ sở hữu dữ liệu; chưa deploy.

## 3. Đã xong

- **Theme và khung trang:** trang chủ, thanh trên chia ô, sidebar accordion, sáng/tối, chữ giao diện tiếng Việt, tìm kiếm tĩnh.
- **Component diagram** `<Uml>` trong `src/components/uml`.
- **Component bài học** trong `src/components/lesson.tsx`: `Exercise`, `Hint`, `Solution`, `LinkGrid`, `LinkCell`.
- **Nội dung:** Bắt đầu (3 trang), SDD (7 trang), Fresher (tổng quan, 9 bài, 11 trang dự án), đề cương Junior, Middle, Senior.
- **Dự án Fresher** `projects/fresher-library-api`: source, test, migration, và `specs/001-library-loans`.
- **Bài thực hành** `projects/fresher-exercises`: package `examples` là code được giải thích trong bài, các package còn lại là lời giải.
- **Tải source:** `scripts/archive.mjs` đóng gói hai dự án vào `public/downloads` khi `pnpm build`. Nó lấy từ commit `HEAD`, nên phải commit trước thì file zip mới có thay đổi mới nhất.

## 4. Mức độ kiểm chứng

| Phần | Đã kiểm tra | Chưa kiểm tra |
|---|---|---|
| Site | `lint`, `types:check`, `build` đạt; mọi link nội bộ đúng; xem ảnh chụp tối, sáng, mobile; hộp phóng to, menu mobile, tìm kiếm tiếng Việt có dấu và không dấu | `npx impeccable detect` |
| Code Java | `mvn verify` đạt với JDK 25 (biên dịch cho Java 21) và PostgreSQL 17.12: 32 test ở `fresher-exercises`, 23 test ở `fresher-library-api`. Đã chạy cả hai ứng dụng và gọi API bằng tay | Chạy bằng JDK 21 |
| Database | Migration và các file `sql/` chạy trên PostgreSQL 17.12 cài trực tiếp | `docker compose up -d`, vì máy đã dùng không có Docker |

## 5. Việc tiếp theo, theo thứ tự

1. Chủ dự án duyệt Fresher. Nội dung nằm ở branch `feat/fresher-content`, chưa merge vào `main`.
2. Kiểm tra `compose.yaml` của hai dự án trên máy có Docker.
3. Sau khi được duyệt, viết level Junior theo đề cương ở `content/docs/junior`.

Tên miền của các bài thực hành là quán cà phê, còn dự án là thư viện, để người học không chép lời giải sang dự án.

## 6. Lưu ý đã biết

- Khi build trên Windows, Next.js 16.5 xuất file prefetch vào thư mục `__next.docs/` thay vì file phẳng, nên console có lỗi 404 lúc prefetch. Chuyển trang vẫn hoạt động. Chưa thử build trên Linux.
- Diagram `dir LR` nhiều node bị thu nhỏ. Nên dùng `dir TB` khi có trên 5 node nối tiếp.
- dagre có thể kéo đường nối đi sau một node khác. Xem ảnh sau khi thêm diagram nhiều quan hệ, và đổi hướng hoặc bớt node nếu bị.
- pnpm 12 từ chối gói phát hành chưa đủ 24 giờ. Khi gặp, ghim bản cũ hơn, không tắt chính sách.

## 7. Cách viết diagram

Thuộc tính `kind`: `usecase`, `sequence`, `class`, `erd`, `package`, `activity`, `state`, `component`, `deployment`, `flow`. Dòng sai cú pháp làm hỏng build, đây là chủ ý.

Diagram dạng node (mọi `kind` trừ `sequence`):

```
dir LR                                   hướng: LR hoặc TB
system sys "Library API"                 khung hệ thống; dùng group cho package
class loan "Loan" <<entity>> @sys        loại, id, tiêu đề, stereotype, khung chứa
| - id : Long                            dòng thân, bắt đầu bằng "| "
| ---                                    đường kẻ ngăn
loan "0..*" -> "1" book : của            quan hệ, số lượng và nhãn
```

- Loại node: `actor usecase class interface entity component package action decision start end state note box db artifact`
- Quan hệ: `--` `->` `..` `..>` `--|>` `..|>` `*--` `o--`, và crow's foot như `||--o{`
- Cột của `entity`: `| PK id : bigint`, với khóa là `PK`, `FK`, `UQ`, `PK,FK` hoặc `--`

Sequence:

```
actor a "Thủ thư"                        actor boundary control entity participant db
a -> b : gọi đồng bộ
b --> a : trả về
b ->> b : gọi chính nó hoặc bất đồng bộ
note a,b : ghi chú
alt điều kiện / else điều kiện / end     cũng có opt, loop, critical, par
```

Lấy code từ file thật thay vì chép: `<include cwd lang="java">projects/.../File.java</include>`. Thêm `#ten-region` để lấy một đoạn nằm giữa `#region` và `#endregion`.

## 8. Lưu ý khi viết

- Bài học lấy code từ `projects/` để nội dung không lệch với source đã test.
- Số liệu theme đo từ Better Auth: nền `#000`, h1 28px/600, h2 24px/600, chữ phụ `rgb(153,153,153)`, sidebar 300px, thanh trên 44px, góc vuông. Không dùng logo, tên hay nội dung của họ.
- Spring Boot 4 đổi tên một số phần so với 3.x: `spring-boot-starter-webmvc`, `spring-boot-starter-flyway`, `@MockitoBean`, và `WebMvcTest` ở `org.springframework.boot.webmvc.test.autoconfigure`.
