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

- **Theme và khung trang:** thanh trên chia ô, sidebar accordion, sáng/tối, chữ giao diện tiếng Việt, tìm kiếm tĩnh.
- **Component diagram** `<Uml>` trong `src/components/uml`.
- **Component bài học** trong `src/components/lesson.tsx`: `Exercise`, `Hint`, `Solution`, `LinkGrid`, `LinkCell`.
- **Hai trang mẫu:** `/docs` và `/docs/fresher/project/spec`.
- **Dự án Fresher** `projects/fresher-library-api`: source, test, migration, và `specs/001-library-loans` gồm `spec.md`, `plan.md`, `tasks.md`, `openapi.yaml`.
- **Lời giải bài thực hành** `projects/fresher-exercises`: mỗi package một bài học, bảng đối chiếu nằm trong README của nó.

## 4. Mức độ kiểm chứng

| Phần | Đã kiểm tra | Chưa kiểm tra |
|---|---|---|
| Site | `pnpm build`, `types:check`, `lint` đều đạt; xem ảnh chụp sáng, tối và mobile | Hộp phóng to diagram, menu mobile, kết quả tìm kiếm tiếng Việt, `npx impeccable detect` |
| Code Java | Mọi file được `javac` kiểm tra kiểu với source Spring Boot 4.2.1 và Spring Framework 7.1.1, không có lỗi | **Chưa build bằng Maven, chưa chạy test nào, chưa khởi động ứng dụng.** Câu JPQL, `ddl-auto: validate`, version trong `pom.xml` cũng chưa được chạy |
| SQL | Hai migration và lời giải SQL đã chạy trên PostgreSQL 16 | Chưa chạy trên PostgreSQL 17 của `compose.yaml` |

## 5. Việc tiếp theo, theo thứ tự

1. `git init`, commit bản này, tạo branch `feat/fresher-content`.
2. Chạy `mvn verify` ở cả hai dự án trong `projects/` (cần `docker compose up -d`). Sửa cho đến khi đạt, trước khi viết bài.
3. Sửa các lỗi đã biết ở mục 6.
4. Viết phần SDD (`content/docs/sdd`): SDD là gì, quy trình spec, plan, tasks, implement, verify, và mẫu tài liệu.
5. Viết phần Bắt đầu: cách học, cài môi trường.
6. Viết 9 bài Fresher (`content/docs/fresher`), mỗi bài lấy lời giải từ package tương ứng:
   1. Java cần cho Spring (`basics`)
   2. IoC và Dependency Injection (`notify`)
   3. Spring Boot hoạt động thế nào (`config`)
   4. REST API (`menu`)
   5. Validation và xử lý lỗi (`member`)
   6. SQL và thiết kế bảng (`sql/`)
   7. Spring Data JPA, gồm N+1 (`order`)
   8. Service và Transaction, gồm lỗi self-invocation (`loyalty`)
   9. Kiểm thử (`loyalty`, `member`)
7. Viết các trang còn lại của dự án Fresher: tổng quan và tải source, user flow, package và class diagram, ERD và lý do thiết kế, sequence cho UC-04 và UC-05, API, plan, tasks, giải thích source mẫu, checklist nghiệm thu.
8. Đề cương Junior, Middle, Senior: danh sách bài và mô tả dự án.
9. Kiểm tra link, chụp màn hình, giao cho chủ dự án duyệt Fresher.

Tên miền của các bài thực hành là quán cà phê, còn dự án là thư viện, để người học không chép lời giải sang dự án.

## 6. Lỗi đã biết

- Thanh trên có link SDD, Junior, Middle, Senior và `/docs/fresher` nhưng các trang đó chưa có, nên đang 404.
- Use case diagram xếp UC-06 ở trên cùng. dagre đảo thứ tự node, cần sắp lại theo thứ tự khai báo.
- Sequence diagram: sau `else`, thanh kích hoạt của các participant bên ngoài không được khôi phục, vì nhánh đầu đã đóng chúng.
- Diagram `dir LR` nhiều node bị thu nhỏ và phải cuộn ngang. Nên dùng `dir TB` khi có trên 5 node nối tiếp.
- `LinkGrid` có số ô lẻ thì để lại một ô trống màu viền.
- `/` đang chuyển hướng sang `/docs`. Chưa có trang chủ.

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
