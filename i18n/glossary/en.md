# English glossary

The English of the sample projects, and of the lessons that quote them. Add a row before you translate a term that is
not here, so that every project uses the same words.

## Rules for the sample projects

- Every string, test name, comment, README and specification in `projects/` is English. The Vietnamese pages quote these
  strings as they are.
- Only the words change. The café, the clinic, the prices and the quantities stay, and so do names of classes, methods,
  files, regions, error codes and rule numbers (`BR-01`, `AC-13`).
- Short, plain English for people who read it as a second language. No idioms, no emoji, no em dash as punctuation.
- A message for a user is a sentence without a final full stop, as the Vietnamese ones were: `Name is required`.
- Money: `35000đ` becomes `35000 VND`, "đồng" becomes `VND`, and `toLocaleString('vi-VN')` becomes `toLocaleString('en-US')`.
- When the accents are the point, such as search without accents or sorting by language, the example keeps a word with
  accents: `Crème brûlée latte` and `Café crème` on a menu, `Hà Nội` found by `ha noi` for a city. Elsewhere Vietnamese
  names lose their accents: `Hanoi`, `Binh`.

## Drinks and food

| Vietnamese | English |
|---|---|
| Đen đá, cà phê đen | Iced black coffee, black coffee |
| Bạc xỉu | White coffee |
| Cà phê sữa, cà phê sữa đá | Milk coffee, iced milk coffee |
| Cà phê muối | Salt coffee |
| Cà phê trứng | Egg coffee |
| Trà | Tea |
| Trà đào | Peach tea |
| Trà vải | Lychee tea |
| Trà sữa | Milk tea |
| Trà trái cây | Fruit tea |
| Trân châu | Tapioca pearls |
| Thạch, thạch dừa, thạch cà phê | Jelly, coconut jelly, coffee jelly |
| Sữa chua | Yogurt |
| Nước cam, nước lọc | Orange juice, water |
| Bánh, bánh sừng bò | Cake, croissant |
| ít đá, ít đường | less ice, less sugar |
| ly, số ly | cup, cups |
| Món | Drink, or Item when it is not always a drink |
| Hết món, sắp hết, còn | Sold out, almost sold out, available |

## People and places

| Vietnamese | English |
|---|---|
| Bình, Đức | Binh, Duc |
| Khách A, khách lẻ | Customer A, walk-in customer |
| T2, T3 (days) | Mon, Tue |
| Tài xế A, nhân viên A | Driver A, staff A |
| Bàn 5 | Table 5 |
| Góc Phố, Quán Gió | Corner Cafe, Breeze Cafe |
| Hà Nội, Đà Nẵng, Huế | Hanoi, Da Nang, Hue |
| Quận 1, Thủ Đức, Cần Giờ | District 1, Thu Duc, Can Gio |
| 1 Hàng Bài, 2 Tràng Tiền, Lò Sũ | 1 Hang Bai, 2 Trang Tien, Lo Su |
| Cầu Đất, Buôn Hồ | Cau Dat, Buon Ho |
| Đêm nhạc, Đêm nhạc Trịnh | Music night, Trinh music night |
| Hội chợ sách | Book fair |
| Đồng hồ quả quýt | Pocket watch |
| Đèn dầu | Oil lamp |

## Messages used by more than one project

| Vietnamese | English |
|---|---|
| Dữ liệu gửi lên không hợp lệ | The request is not valid |
| Hệ thống gặp lỗi, hãy thử lại sau | Something went wrong, try again later |
| Dữ liệu vừa bị thay đổi, hãy thử lại | The data has just changed, try again |
| X là bắt buộc | X is required |
| X tối đa N ký tự, X dài tối đa N ký tự | X can have at most N characters |
| Tối thiểu N, tối đa N | At least N, at most N |
| Cần ít nhất 1 ly | At least 1 cup is needed |
| Số lượng phải là số nguyên dương | Quantity must be a positive whole number |
| X đã xong | X is ready |
| X quá dài | X is too long |
| Email không đúng định dạng | Email is not valid |
| Email đã được đăng ký | Email is already registered |
| Không tìm thấy X | X not found |
| Vai trò của bạn không được làm việc này | Your role may not do this |
| Phải là số nguyên không âm | Must be a whole number, 0 or more |

## Domain terms

| Vietnamese | English |
|---|---|
| Bối cảnh, mục tiêu, ngoài phạm vi | Context, goals, out of scope |
| Thuật ngữ, quy tắc nghiệp vụ | Glossary, business rules |
| Tác nhân, luồng chính, luồng phụ | Actor, main flow, alternative flows |
| Tiêu chí nghiệm thu | Acceptance criteria |
| Yêu cầu phi chức năng | Non-functional requirements |
| Đầu sách, bạn đọc, phiếu mượn, thủ thư | Book, member, loan, librarian |
| Lịch khám, bệnh nhân, bác sĩ, lễ tân | Appointment, patient, doctor, receptionist |
| Đơn hàng, giữ chỗ, tồn vé, loại vé | Order, hold, ticket inventory, ticket type |
| Phiên đấu giá, lượt trả giá, quyền mua | Auction, bid, right to buy |
| Đơn giao, tài xế, mã theo dõi, khu vực | Delivery, courier, tracking code, zone |
| Khung giờ, lời nhắc | Time slot, reminder |
| Hóa đơn, ca làm | Receipt, shift |
| Câu hỏi còn mở | Open questions |

## Site and lesson terms

| Vietnamese | English |
|---|---|
| Lộ trình | Roadmap |
| Mảng | Track for one course, field for a group (Foundations, Backend, Frontend, Operations, AI) |
| Chặng | Stage |
| Khóa (học) | Course |
| Đang soạn | In progress (the label on the site), being written in prose |
| Vận hành | Operations |
| Đặc tả | Specification |
| Cài môi trường | Set up your environment |
| Bộ bài tập | Exercise project |
| Quán, chuỗi quán, chi nhánh | Cafe, cafe chain, branch |
| Bản lưu (cache), bản lưu cũ | Cached copy, stale copy |
| Hạn dùng (cache) | Expiry, expiry time |
| Đợi chung | Wait together |
| Redis ngừng | Redis is down, Redis outage |
| Ghi song song | Concurrent writes |
| Mượn trả sách, Đặt lịch khám, Bán vé sự kiện, Nền tảng giao hàng, Đấu giá trực tuyến (project names) | Library lending, Clinic appointments, Event tickets, Delivery platform, Online auction |
| Bản phát hành thứ sáu (project name) | The release on Friday |
| Sự cố, triệu chứng, bằng chứng | Incident, symptom, evidence |
| Tái hiện (lỗi, sự cố) | Repeat |
| Quay về phiên bản trước | Go back to the earlier version |
| Bảng xếp hạng (người trả giá) | Leaderboard |
| Bài thực hành (part of a lesson) | Exercise (the section heading stays Practice) |
| Tách service | Split an application into services |
| Dữ liệu sai (400) | Invalid data |
| Nghiệm thu (as an action) | Check the result against the specification |
| Dự án cuối level | Level project |
| Nên học theo thứ tự nào | What order to learn in |
| Trong lúc chờ bài | While the lessons are being written |
| Câu hỏi hay gặp | Common questions |
| Bắt đầu / Bắt đầu từ đâu | Get started / Where to start |
| Trình tự (title), Biểu đồ trình tự | Sequences, sequence diagram |
| Level Fresher (title) | Fresher level (the same for the other levels) |
| Đăng nhập | log in (verb), login (noun). "sign in" only in the title of a page of another site |
| Hủy (đơn, lịch) / transaction bị hủy | cancel, cancelled / rolled back |
| Giờ của quán, giờ phòng khám | the time zone of the cafe, clinic time |
| Hóa đơn | tab (still open), receipt (printed), or the word of the class or table in the code |
| Người giao, tài xế | courier |
| Phiếu | loan (library), slip (order of a table), ticket (kitchen, queue), coupon (gift) |
| Lượt quét | sweep |
| Cầu dao đang ngắt | the circuit breaker is open |
| Dồn tải (cache) | cache stampede |
| Phiên (đăng nhập) | session |
| Đồ giả (test) | fake |
| Class cha, class con | parent class, child class |
| Bảng nối | join table |
| Hạn trả | due time |
| Đổi token | exchange a token |
| Bàn giao | handover |
| Bên gửi / bên nhận | provider / consumer (contract), sender / receiver (message) |
| Spelling | American: behavior, organizer, defense. Exception: cancelled, as in the code |

## Texts that repeat on many pages

Use exactly these, so that the same page of two projects looks the same.

| Vietnamese | English |
|---|---|
| `Bài N: ...`, `Dự án: ...` (titles) | `Lesson N: ...`, `Project: ...` |
| Đặc tả yêu cầu (title) | Requirements specification |
| Kế hoạch, Task, Nghiệm thu (titles) | Plan, Tasks, Acceptance check |
| Giải thích source mẫu (title), Source mẫu | Sample source explained, Sample source |
| Package và class, Module và class, Service và class | Packages and classes, Modules and classes, Services and classes |
| Ôn Java / JavaScript trước khi học | Review Java / JavaScript before you start |
| Các mảng | Tracks |
| Các bài | Lessons |
| Tài liệu | References |
| Công nghệ, Quyết định thiết kế, Điều chưa giải quyết | Technology, Design decisions, Open questions |
| Đặc tả use case | Use case specifications |
| Tự hỏi sau khi so sánh | Questions to ask yourself after comparing |
| Kiểm tra bằng tay | Check by hand |
| Học xong làm được gì | What you can do afterwards |
| Bạn sẽ luyện | What you will practice |
| Cách làm, Các bước | How to do it, Steps |
| Chất lượng | Quality |
| Tiêu chí và bằng chứng | Criteria and evidence |
| Quy tắc chưa nằm trong tiêu chí | Rules that no criterion covers |
| Quyết định | Decisions |
| Quy tắc nào được database bảo vệ | Which rules the database protects |
| Bức tranh chung | The big picture |
| Mã lỗi, Các đường dẫn, Cấu hình, Ví dụ | Error codes, Endpoints, Configuration, Example |
| Cần biết trước, Cần biết gì trước | What you need to know first |
| Cần cài, Cần những gì, Chuẩn bị | What to install, What you need, Preparation |
| Ôn trước khi học | Review before you start |
| Lỗi hay gặp | Common mistakes |
| Chạy thử | Try it |
| Cấu trúc | Structure |
| Đặc tả dùng chung với Spring Boot | Specification shared with Spring Boot |
| Riêng cho Node.js | Only for Node.js |
| Giai đoạn N: ... | Phase N: ... |
| Kết quả, rút gọn / Kết quả (bỏ bớt header) | Output, shortened / Output (some headers left out) |
| Mã, Quy tắc, Mã lỗi khi vi phạm (table) | Code, Rule, Error code when broken |
| Phần, Lựa chọn, Lý do (table) | Part, Choice, Reason |
| Bài, Nội dung, Câu hỏi trả lời được (table) | Lesson, Content, Questions you can answer |
| Phần của dự án, Bài học liên quan (table) | Part of the project, Related lesson |
| Thuật ngữ, Tên trong code, Nghĩa (table) | Term, Name in the code, Meaning |
| Method, Đường dẫn, Ai gọi được, Use case, Thành công (table) | Method, Path, Who can call it, Use case, Success |
| Khi nào dùng, Ưu điểm, Nhược điểm | When to use it, Advantages, Disadvantages |
| Đọc trang này sau khi đã tự làm. | Read this page after you have built it yourself. |
| Đọc kỹ hơn, NestJS: | Read more, NestJS: |
| Học xong bài này, bạn ... | After this lesson, you can ... |

## Git and GitLab

These stay in English in Vietnamese: commit, branch, merge, rebase, squash, stash, tag, remote, push, pull, fetch, clone,
fork, conflict, staging area, upstream, fast-forward, detached HEAD, reflog, hook, hotfix, release, pull request, merge
request, review, approve, ruleset, protected branch, worktree, issue, label, template, runner. The Vietnamese verb is
"tạo commit" or "commit", never "cam kết"; "tạo branch", never "nhánh".

| Vietnamese | English |
|---|---|
| Lịch sử (commit) | History |
| Chép commit | Copy a commit |
| Hoàn tác | Undo |
| Máy chủ | Server |
| Trên máy của bạn | On your machine |
| Bộ bài tập | Exercise project |
| Tra cứu, Xử lý sự cố | Look up, Troubleshooting |
| Mật khẩu, khóa: secret | Secret |
| Thu hồi | Revoke |
| Cơ bản, Làm việc nhóm, Nâng cao | Basics, Teamwork, Advanced |

## CI/CD

These stay in English in Vietnamese: CI, CD, workflow, job, step, action, event, trigger, runner, pipeline, stage, cache, matrix,
artifact, secret, variable, environment, permission (as the key `permissions`), token, image, container, registry, tag, deploy,
rollback, log, script, server, executor, YAML, linter, volume, hidden job, instance runner, project runner, group runner, push option. Page names of GitHub and GitLab stay in English and are bold.

| Vietnamese | English |
|---|---|
| Lượt chạy | Run (of a workflow or a pipeline) |
| Chạy lại | Run again, re-run |
| Đạt, không đạt | Pass, fail |
| Triển khai: deploy | Deploy |
| Phiên bản trước | The previous version |
| Địa chỉ nội bộ, mạng nội bộ | Private address, private network |
| Tên miền | Domain |
| Certificate, self-signed, firewall (stay in English) | Certificate, self-signed, firewall |
| Biến môi trường (what `env` or `--env` sets; Variable is the setting of GitHub or GitLab) | Environment variable |
