# Bàn giao: Enter SWE

Site học software engineering theo từng mảng, kèm blog và tin công nghệ, làm bằng Fumadocs. Tên cũ là Spring Training rồi Backend Academy. Đọc file này trước khi viết tiếp.

## 1. Yêu cầu của chủ dự án

- Site Fumadocs chứa mọi kiến thức backend developer cần, chia theo mảng: Linux, Network, Git, SQL, Spring Boot, Node.js (Express, NestJS), Docker, Nginx, CI/CD, Kubernetes, SDD. Sau này còn thêm mảng khác.
- Mở rộng ngày 2026-12-28: thêm Frontend, AI, blog cá nhân và tin công nghệ tự động. Quyết định chi tiết nằm ở mục 2.
- Mảng framework chia level Fresher, Junior, Middle, Senior. Mảng công cụ chia theo chủ đề.
- Mỗi bài có: lý thuyết, cơ chế hoạt động kèm diagram, giải thích code, bài thực hành, gợi ý, lời giải.
- Diagram theo phong cách Visual Paradigm.
- Sau mỗi level có một dự án thực hành, kèm source code mẫu để đối chiếu và tài liệu đặc tả: use case, user flow, package, sequence, ERD và các diagram cần thiết khác.
- Quy trình hướng đến là Spec Driven Development, ưu tiên training theo hướng đó.
- Theme đen trắng, góc vuông, theo phong cách https://better-auth.com/docs/introduction. Không dùng màu nhấn, phân biệt mảng bằng icon.
- Dùng skill https://github.com/letrucdev/agent-skills (đã cài vào `.claude/skills` và `.agents/skills`).
- Dùng thêm skill chính thức `fumadocs` (từ `fuma-nama/fumadocs`, cài cùng chỗ). Nó chạy `npx @fumadocs/cli@latest agent` để lấy hướng dẫn.
- Không dùng tên của chủ dự án làm nhãn hoặc giá trị nhập, trừ khi được yêu cầu.

## 2. Quyết định đã chốt (không hỏi lại)

| Chủ đề | Quyết định |
|---|---|
| Phạm vi | Làm từng level. Xong một level thì chờ duyệt rồi mới làm level sau. Cả bốn level đã duyệt và merge vào `main`. |
| Dự án thực hành | Mỗi level một dự án riêng |
| Đăng nhập | Fresher chưa có, Junior dùng JWT, từ Middle dùng OIDC |
| Database | PostgreSQL, `snake_case`, thời gian là `timestamptz` theo UTC |
| Kiểm tra Java | Compile và chạy test trước khi giao |
| Cấu trúc | Mỗi mảng là một root folder của Fumadocs, có mục lục riêng. `src/lib/tracks.ts` là danh sách mảng duy nhất |
| Đường dẫn | `/docs/<mảng>/...`. Link cũ `/docs/fresher...` và `/docs/setup` chuyển hướng 308 trong `next.config.mjs` |
| Bài trùng chủ đề | Bài Docker, Kubernetes, SLO của Spring Boot ở nguyên chỗ và dạy phần riêng của Spring. Mảng mới dạy bản thân công cụ, hai bên liên kết với nhau |
| Mảng chưa có bài | Ghi "Đang soạn" ở lộ trình và trang của lĩnh vực, không vào menu. Trang chủ không phân biệt. Mở mảng bằng cách đặt `href` |
| Chuyển động | Trang chủ: nền ký tự sáng theo con trỏ (vệt rơi tự dừng sau 5 giây), hai chùm sáng trắng xám từ hai góc trên đưa qua đưa lại một lần trong 5 giây rồi đứng yên (`Spotlight`), một tính năng đi qua năm lĩnh vực trong ô terminal, ô lĩnh vực hiện dần và sáng theo con trỏ, từ khóa ở đầu trang lật qua tên các mảng một vòng rồi dừng ở "Software Engineering" (viết hoa chữ đầu mỗi từ như tên các mảng, chạy lại khi rê chuột vào), sáu bước của một bài sáng dần theo cuộn. Bài học: chỉ có tia tiến độ bên trái, từ màn hình `xl`. Terminal có nút dừng, mọi chuyển động tắt theo `prefers-reduced-motion` |
| Trang chủ | Nói về cả site, không riêng mảng nào: câu giới thiệu và hai nút (Xem lộ trình, Cách học), ô terminal theo một tính năng, mỗi lĩnh vực một chặng, năm ô, mỗi ô là một link tới trang riêng (`content/docs/(start)`: `foundations`, `backend`, `frontend`, `operations`, `ai`), bên trong chỉ có tên các phần cùng một kiểu chữ, không có link hay nhãn, góc phải dưới là icon của lĩnh vực phóng lớn, nét mảnh, rồi "Từ hiểu đến làm được": tiêu đề và icon nét mảnh của bước hiện tại đứng yên bên trái, sáu bước chữ lớn bên phải; rồi blog. Lời văn trang chủ được phép bay bổng hơn bài học. Đã thử rồi bỏ: Canvas Text ở tiêu đề, khung ví dụ có diagram và code (màu của diagram lệch với trang chủ) |
| Font | Chữ thường dùng Inter, code dùng JetBrains Mono và tắt ligature để `->`, `!=` hiện đúng từng ký tự. Không dùng Geist và Geist Mono: dấu chồng như ế, ề, ấ bị dính vào nhau |
| Aceternity UI | Dùng component miễn phí, chép vào `src/components/aceternity` và ghi nguồn ở đầu file. Giữ đen trắng, góc vuông: không dùng màu và hiệu ứng phát sáng gốc. Trang giấy phép của họ cấm phát tán lại mã nguồn, phần hỏi đáp chỉ cấm làm thư viện cạnh tranh; chủ dự án biết và chọn dùng |
| Thứ tự viết | Chặng 1 (tên, nhóm mảng, blog), chặng 2 (tin tức), rồi mảng Agent Skills và AI Agent, sau đó Node.js. Duyệt xong mới sang phần kế |
| Tên | Enter SWE. Repo GitHub và dự án Vercel đều đã đổi tên thành `enterswe` |
| Logo | Máy tính cổ vẽ phối cảnh, màn hình đen có ký hiệu Enter (`src/components/shell/logo.tsx`). Favicon là bản nhìn thẳng theo lưới 16px (`src/app/icon.svg`, `favicon.ico`), icon điện thoại là `apple-icon.png`. Màu cố định, dùng chung cho nền sáng và tối |
| Tên miền | `www.enterswe.dev`, bản không có `www` chuyển hướng sang đó (cấu hình trên Vercel). Địa chỉ `spring-training-opal.vercel.app` chuyển hướng 308 trong `next.config.mjs` |
| Hình chia sẻ (OG) | Mẫu "máy tính" cho trang chủ và trang không có hình riêng, một mẫu chung cho bài học, blog, tin tức. Đã chọn trong ba mẫu, hai mẫu bỏ là terminal và màn hình có ký hiệu Enter lớn |
| Nhóm mảng | Theo lĩnh vực: Nền tảng, Backend, Frontend, Vận hành, AI. Đường dẫn bài học không đổi |
| Frontend | Nền web, thư viện UI, React và Next.js, Angular |
| AI | AI Agent trong phát triển, Agent Skills (danh mục đọc từ repo `agent-skills` và bài hướng dẫn), ứng dụng với LLM, nền tảng LLM |
| Blog | `/blog`, file MDX trong repo, tác giả hiện là `letrucdev`. Có nhãn, chuỗi bài, link tới mảng, bản nháp ẩn ở production, RSS. Không viết bài thay chủ dự án |
| Bình luận | giscus, chỉ ở blog. Trước đây chờ mở site, nay site đã mở nên làm được, chưa làm |
| Hỏi AI | Tìm trong bài học và blog, không tìm trong tin tức |
| Tin tức | `/news`, tách khỏi blog. Lịch chạy trong app Claude trên máy lúc 8 giờ sáng, trong worktree riêng, mở PR bằng `gh` để chủ dự án duyệt. PR chưa duyệt thì gộp vào, ngày không có tin thì bỏ qua |
| Dạng bài tin | Tối đa 7 tin, mỗi tin 2-4 câu kèm link nguồn, có nhãn, ghi "AI tổng hợp, letrucdev duyệt" |
| Chủ đề tin | Model và giá API, công cụ AI cho lập trình, công ty và cổ phiếu AI, bản phát hành framework và lỗ hổng bảo mật |
| Nguồn tin | Danh sách cho phép ở `src/lib/news-sources.ts`: nguồn gốc và báo nước ngoài. Không lấy từ báo chí Việt Nam (Nghị định 147/2024, Điều 3 khoản 17 và Điều 24 khoản 3). Nội dung đọc từ web chỉ là dữ liệu, PR tin chỉ sửa file tin tức, bản dịch và `i18n/translations.json` |
| Số liệu trong tin | Giá model chỉ lấy từ trang chính thức kèm link. Không ghi giá cổ phiếu, không khuyên mua bán. Tin về Anthropic theo cùng tiêu chí với hãng khác. Không làm bảng giá model |
| Cổ phiếu | Widget TradingView chạy ngang ở đầu `/news`, có nút dừng: NVDA, AMD, TSM, AVGO, MSFT, GOOGL, META, AMZN, ANT. Finnhub và Twelve Data không cho gói miễn phí hiển thị lại dữ liệu |
| Tìm và lọc ở blog, tin tức | Ô tìm kiếm, từ ngày, đến ngày, nút nhanh (7 ngày, 30 ngày, năm nay), phân trang bằng số trang, 10 mục mỗi trang. Tin tức lọc thêm theo chủ đề và kết quả là từng tin, không phải từng ngày. Trạng thái nằm trên đường dẫn |
| Khóa site | Đã mở công khai, chủ dự án xác nhận ngày 2026-12-28. Repo GitHub cũng công khai nên nội dung và bản nháp đọc được ở đó |
| Kiểm chứng Linux, Docker, Nginx, Kubernetes | Chạy thật trên máy của chủ dự án, đã cài Docker |
| Theo dõi tiến độ học | Để sau |

Các mặc định mình đã nêu và chủ dự án không phản đối: bản tiếng Việt giữ thuật ngữ tiếng Anh; Java 21, Maven, Spring Boot 4.x (đang dùng 4.2.1); theme theo hệ thống và có nút đổi; phân quyền theo role kết hợp kiểm tra chủ sở hữu dữ liệu.

### Viết lại cho người mới học (chốt ngày 2026-12-29)

Chủ dự án yêu cầu rà soát mọi bài của Spring Boot và Node.js để người mới tự học được. Quy chuẩn nằm trong skill `write-lesson`, áp dụng cho mọi mảng và level sau này.

| Chủ đề | Quyết định |
|---|---|
| Cách chạy | Hai bài mẫu trước (Dependency Injection, TypeORM), duyệt xong thì subagent viết song song mọi level |
| Người học ở Fresher | Đã học lập trình cơ bản, cần ôn lại |
| Ví dụ nhỏ | Ngay sau từng khái niệm trong phần Lý thuyết. Đoạn 1-3 dòng viết trong bài, còn lại là file trong `projects/` |
| Tài liệu gốc | Dòng "Đọc kỹ hơn" cuối mỗi khái niệm, dẫn đúng mục |
| Nhãn ô code | Tên file, path, link GitHub. Tự sinh trong `src/lib/remark-code-source.ts`, hiển thị bằng `src/components/code-source.tsx` |
| Thuật ngữ | Giữ tiếng Anh cả ở tên bài, lần đầu kèm một câu giải nghĩa. Đường dẫn không đổi |
| Độ dài | Tối đa 1.200 từ nhìn thấy, phần sâu để trong `<Advanced>` |
| Thực hành | Fresher, Junior và mảng ngôn ngữ có bài khởi động. Bài chính giữ yêu cầu cũ |
| Mảng ngôn ngữ | Hai mảng mới, Java và JavaScript và TypeScript, mỗi mảng 6 bài, thuộc nhóm Nền tảng. Trang và menu Fresher dẫn sang. Bài Java, TypeScript và event loop đang có vẫn ở Fresher. Mảng Nền web bỏ phần ngôn ngữ |
| Phạm vi | 79 bài và 12 bài mới. Trang dự án chỉ sửa thuật ngữ. Không sửa cách chạy của dự án mẫu |
| Model | Sonnet viết Fresher, Junior và mảng ngôn ngữ. Opus viết Middle, Senior và rà soát |
| Đọc lại | Xong mỗi level thì một subagent mới đọc như người mới học, sửa hết chỗ vướng rồi đọc lại |

Trạng thái: cả 79 bài đã viết lại và 12 bài mới đã viết xong trên branch `docs/beginner-friendly-lessons`. Mỗi nhóm bài qua ba bước: viết, một subagent Opus rà soát kỹ thuật và chạy thử bài tập, rồi đọc lại hai lần như người mới học. Chủ dự án duyệt và cho merge vào `main` ngày 2026-12-29.

Các điều cần biết khi viết hoặc sửa bài:

- `pnpm lessons:check` không biên dịch MDX. Tiêu đề như `### Promise<T>` qua được bước này nhưng làm hỏng `pnpm build`: đặt phần đó trong dấu backtick.
- Bài được phép dài hơn 1.200 từ thì khai báo trong `LONGER_LESSONS` của `scripts/check-lessons.mjs`. Hiện chỉ có bài SQL của Node.js Fresher.
- Lỗi người đọc gặp nhiều nhất là test của bài tập đòi điều mà đề không nói. Sau khi sửa đề hoặc test, so lại từng assertion với đề.
- PowerShell cắt tham số `-D` có dấu chấm nếu không có dấu nháy. Trong bài viết `mvn test "-Dtest=XIT"`, không dùng `-Dit.test`. Biến môi trường đặt ở đầu lệnh chỉ chạy trong Git Bash, macOS và Linux.
- Lệnh bật database là `docker compose up -d --wait`. PostgreSQL trong các `compose.yaml` của bài tập có healthcheck, thiếu `--wait` thì lệnh kế tiếp có thể lỗi.
- Vitest ẩn `console.log` khi chạy từ agent. Muốn thấy thì thêm `--reporter=default --silent=false`.
- Tên class của ví dụ không được trùng nhau trong cùng một ứng dụng Spring, kể cả khác package: hai bean trùng tên làm mọi test có context đều lỗi.

Link GitHub trên nhãn ô code trỏ vào `main`, nên file mới trên branch chỉ mở được sau khi merge và push.

### Đa ngôn ngữ (chốt ngày 2026-12-29)

| Chủ đề | Quyết định |
|---|---|
| Mục tiêu | Người học ở các nước đang phát triển tìm thấy site qua Google và trợ lý AI |
| Ngôn ngữ | Chỉ Việt và Anh. Chủ dự án bỏ các ngôn ngữ khác ngày 2026-12-29 |
| Đường dẫn | Tiếng Anh ở gốc, tiếng Việt ở `/vi`. Có gợi ý đổi ngôn ngữ, không tự chuyển hướng |
| Chuyển gốc | Một lần, khi mọi bài tiếng Anh đã duyệt. Link cũ mở bản Anh, có dải gợi ý sang bản Việt |
| Phạm vi dịch | Tất cả, kể cả blog và tin tức |
| Nguồn dịch | Tiếng Anh là gốc cho tất cả: bài học, menu, blog, tin tức, chữ giao diện. Viết và duyệt tiếng Anh trước, rồi dịch sang Việt. Chốt ngày 2026-12-30, thay cho quyết định viết tiếng Việt trước |
| Model | Sonnet dịch, Opus rà soát. Chủ dự án duyệt bản Anh: hai bài mẫu trước, phần còn lại một lần |
| Thuật ngữ | Một bảng Việt - Anh ở `i18n/glossary/en.md` |
| Code mẫu | Chuỗi, README và đặc tả là tiếng Anh, dùng chung cho mọi ngôn ngữ, giữ bối cảnh và con số. Làm trước, merge riêng. Đặc tả hiện trong trang dự án thì viết thẳng trong trang, theo ngôn ngữ của trang |
| Bài chưa dịch | Ẩn khỏi menu, sitemap và hreflang |
| Đồng bộ | Đánh dấu bản dịch đã cũ, dịch lại theo đợt |
| Tin tức | Tóm tắt bằng tiếng Anh từ nguồn, rồi dịch sang Việt. Một PR có cả hai bản để chủ dự án duyệt, script so link và chủ đề |
| Tìm kiếm | Mỗi ngôn ngữ một chỉ mục tĩnh |
| Báo lỗi dịch | Nút mở GitHub issue điền sẵn |
| Mảng mới | Đã viết tiếp được, vì bản Anh lên production ngày 2026-12-29 |

### Git và CI/CD (chốt ngày 2026-12-31)

| Chủ đề | Quyết định |
|---|---|
| Mục tiêu | Học xong là làm được ngay. Dễ hiểu, không dài dòng, không hàn lâm |
| Chia mảng | Dùng hai mảng có sẵn. `git`: Git, làm việc trên GitHub và GitLab, sự cố. `ci-cd`: GitHub Actions, GitLab CI, runner, tự host GitLab |
| Bài của mảng Git | 14 bài: commit đầu tiên; staging, diff, log, `.gitignore`; branch và merge; conflict; remote và SSH key; pull request trên GitHub; ruleset, CODEOWNERS, issue; merge request, group và quyền trên GitLab; quy trình branch, tag, release; restore, reset, revert, reflog; rebase, squash, cherry-pick; stash, bisect, blame, worktree; lộ secret, file lớn, hook, ký commit; thực hành tổng hợp |
| Bài của mảng CI/CD | 13 bài: workflow đầu tiên; test, cache, matrix, artifact; secret, permissions, environment; dùng lại workflow và action; build image, deploy, rollback; pipeline GitLab đầu tiên; rules, needs, cache, include; GitHub runner trên Linux; runner an toàn, dùng một lần; GitLab Runner; cài GitLab với domain và HTTPS; backup, restore, nâng cấp; thực hành tổng hợp |
| Sự cố | Trong từng bài, thêm một trang tra cứu theo thông báo lỗi cho mỗi mảng, và script tạo repo bị hỏng để người học tự sửa |
| Mẫu bài | Giữ mẫu hiện tại của `write-lesson` |
| Quy tắc "vì sao" | Mỗi ví dụ nêu vấn đề cần giải quyết, từng phần làm gì, bỏ đi thì sao. Đã thêm vào `write-lesson` |
| Bài cũ | Rà hơn 90 bài theo quy tắc "vì sao" sau khi xong hai mảng này, mỗi mảng một lần duyệt (Spring Boot: mỗi cấp một lần). Java (6 bài) đã duyệt và lên trang thật. JavaScript (6 bài) đã duyệt và lên trang thật. Spring Boot cấp Fresher (9 bài) đã duyệt và lên trang thật. Spring Boot cấp Junior (11 bài) đã duyệt và lên trang thật. Spring Boot cấp Middle (12 bài) đã rà xong trên branch `docs/spring-middle-why`, chờ duyệt. Còn lại: spring-boot (Senior), nodejs, agent-skills, ai-agent, sdd. Cách làm: bỏ từng phần của ví dụ, chạy thật để lấy lỗi, thêm một câu nói bỏ đi thì sao; đặt câu mới sau câu dùng "nó", không chen vào giữa. Chạy lại từng ví dụ và so với ô kết quả trên trang: bài 2 của JavaScript từng in sai ở cả hai ngôn ngữ |
| Công cụ | Dòng lệnh là chính. VS Code chỉ cho conflict và xem diff |
| Thực hành cuối mảng | Tình huống như đi làm, không phải dự án có đặc tả. Script tự chấm phần chấm được |
| GitLab CI | Runner có sẵn của GitLab.com đòi thẻ thanh toán, nên bài đầu cho người học tự chạy runner |
| Tự host GitLab | Chỉ trên server Linux, cài bằng Linux package trên Ubuntu. Người học dùng VPS hoặc máy ảo từ 8 GB RAM. Docker trên Windows không được GitLab hỗ trợ |
| Kiểm chứng GitLab | Máy ảo Ubuntu trên máy chủ dự án, dùng cho mọi bài GitLab. HTTPS thử bằng chứng chỉ tự ký, Let's Encrypt viết theo tài liệu và ghi là chưa kiểm tra |
| Kiểm chứng runner GitHub | Repo riêng tư `letrucdev/runner-lesson-lab` (chủ dự án đồng ý, tạo ngày 2026-12-31), runner trong container. Chủ dự án đã xóa repo sau khi thử xong, muốn thử lại thì tạo repo riêng tư mới. Không gắn runner vào repo công khai như `enterswe` |
| Deploy | Lên một server Linux bằng Docker, có rollback. Không dùng Kubernetes |
| Ngoài phạm vi | Runner trên Kubernetes, GitLab nhiều máy, tính năng GitLab trả phí, Bitbucket, Jenkins |
| Thứ tự | Phần 1: mảng Git, trên branch `feat/git-track`. Phần 2: GitHub Actions và GitLab CI. Phần 3: tự host, thực hành, tra cứu. Duyệt xong mới sang phần kế. Làm song song với Node.js Senior |

**Phần 1 đã merge vào `main` ngày 2026-12-31 (`c5c6204`).** Mỗi bài có 5 câu trắc nghiệm. 14 bài và trang tra cứu ở `content/docs/git`, bản Việt ở `content/translations/vi/docs/git`. Ví dụ và bài tập ở `projects/git-exercises` (`bash test.sh` chạy lại mọi ví dụ và lời giải).

- Đã kiểm chứng: mọi ví dụ và bài tập với Git 2.56 trên Windows, bài tập với Git 2.43 trên Ubuntu; pull request, ruleset, tag, release trên repo công khai `letrucdev/git-lesson-sandbox`; vai trò, protected branch, merge request trên GitLab CE 19.7 chạy trong WSL (`gitlab-lab`). Mọi trang tiếng Anh và tiếng Việt đã qua người đọc thử như người mới, và đọc lại sau khi sửa. Đã thử thêm: phím bấm trong Vim, nano trên Ubuntu, `>` của PowerShell 5.1.
- Chưa kiểm chứng: thao tác bấm trên web GitHub và GitLab (tên nút lấy từ tài liệu), người thứ hai duyệt pull request, CODEOWNERS tự mời người review, push protection và câu chữ nó in ra, nhãn Verified, lỗi file quá 100 MB, fork, Git LFS, ký commit, macOS, các bước trong VS Code, vị trí mục "Open Git Bash here" trong menu Windows 11.
- Chủ dự án đã xóa `git-lesson-sandbox` sau khi thử xong. Muốn thử lại thì tạo repo mới.
- Git mỗi phiên bản in chữ hơi khác nhau, nên `test.sh` có thể báo ví dụ sai khi không dùng Git 2.56. Xem README của dự án bài tập.

**Phần 2 và 3 viết xong trên branch `feat/ci-cd-track` ngày 2026-12-31, đã merge vào `main` cùng ngày.** 13 bài và trang tra cứu ở `content/docs/ci-cd`, bản Việt ở `content/translations/vi/docs/ci-cd`, mỗi bài 5 câu trắc nghiệm. Ví dụ và bài tập ở `projects/ci-cd-exercises`: `bash test.sh` kiểm tra cú pháp workflow, chạy từng bài tập trước và sau lời giải, rồi chạy mọi bài tập theo thứ tự bài học trong cùng một repo.

- Quyết định thêm khi viết: bài 8 dùng user riêng không có quyền quản trị và không thuộc group `docker`; bài 9 chạy mỗi job trong một container mới; bài 10 tách runner build image, để protected; bài 12 không dùng `backup_keep_time`, vì một lần backup hỏng vẫn để lại file trông bình thường rồi GitLab xóa các bản tốt. Trang tra cứu không giới hạn số từ.
- Đã kiểm chứng: workflow trên `git-lesson-sandbox` bằng máy của GitHub; runner GitHub trong container với `runner-lesson-lab`, gồm việc **Re-run failed jobs** dùng giá trị mới của secret; pipeline và runner trên GitLab CE 19.7; cài GitLab với certificate tự ký; backup, khôi phục trên server trống, nâng cấp 19.4 lên 19.5 rồi quay về, và nâng cấp hỏng giữa chừng, trong container có systemd, dữ liệu khoảng 1 MB.
- Chưa kiểm chứng: VPS hay server thật (kể cả 8 GB RAM và dữ liệu lớn); Let's Encrypt cấp và gia hạn thành công; bản ghi DNS, firewall của nhà cung cấp, e-mail; thao tác bấm trên web GitHub và GitLab (tên nút lấy từ tài liệu); fine-grained token thật cho runner dùng một lần; các mốc 24 giờ, 14 ngày của runner; ARM64, macOS, sửa file `hosts` trên Windows; hai backup cùng lúc; nhiều đêm backup liên tiếp; **Re-run failed jobs** với variable.
- Không gắn runner vào repo công khai. Chủ dự án đã xóa cả hai repo thử `git-lesson-sandbox` và `runner-lesson-lab`, nên không xem lại được các lượt chạy cũ.
- Đã dọn: máy WSL `gitlab-lab`, các container và volume `cid-*`, các image chỉ dùng để thử (gitlab-runner, actions-runner, docker dind, actionlint, ubuntu 24.04...), file tạm. `test.sh` tự tải lại `rhysd/actionlint:1.7.12` khi chạy. Muốn thử lại GitLab thì phải cài mới theo bài 11.
- Còn lại trên Docker: 7 volume không tên, gần như trống, và các image `gliderlabs/herokuish`, `postgres:9.6.16`, `alpine/git`, `alpine`, `docker:29.1.4`: chưa chứng minh được phiên nào tạo, nên không xóa.

### Ôn tập bằng trắc nghiệm (chốt ngày 2026-12-31)

| Chủ đề | Quyết định |
|---|---|
| Nơi giữ đáp án | Trong repo, chỉ server đọc. Repo công khai nên ai tìm trên GitHub vẫn thấy, chủ dự án biết và chấp nhận |
| Câu hỏi | 5 câu mỗi bài, một hoặc nhiều đáp án, chấm ngay sau từng câu |
| Khi sai | Giải thích các ô đã chọn sai rồi cho làm lại. Chỉ thiếu thì báo còn thiếu, không nói ô nào. Có nút Xem đáp án sau 2 lần sai, đếm ở trình duyệt |
| Tổng kết | Số câu đúng ngay lần đầu. Không lưu kết quả |
| Nơi khác | Câu hỏi không có trong tìm kiếm, bản chép Markdown, `llms.txt`, Hỏi AI |
| Giới hạn số lần gọi | Chưa làm |
| Thứ tự | Hai bài mẫu (Dependency Injection, TypeORM), duyệt xong mới viết các bài còn lại. Bài Node.js Senior làm cùng branch của level đó, trước khi merge |
| Model | Sonnet viết Fresher, Junior và mảng ngôn ngữ. Opus viết phần còn lại và rà soát |

Trạng thái: chủ dự án duyệt hai bài mẫu ngày 2026-12-31. Cả 91 bài có phần Thực hành trên `main` đã có câu hỏi, hai ngôn ngữ, chủ dự án cho merge vào `main` cùng ngày. Mỗi nhóm bài do một subagent viết và một subagent Opus khác rà soát. Lỗi hay gặp nhất là lý do sai làm lộ đáp án. Sáu bài Node.js Senior có câu hỏi từ ngày 2026-12-31, viết trên branch của level đó và được một subagent khác rà soát. `pnpm lessons:check` báo bài nào chưa có câu hỏi.

## 3. Đã xong

- **Khung trang:** trang chủ có `FeatureDemo`, `TrackGrid` và `LessonSteps` (`src/components/home`), trang tổng quan của mảng framework dùng `<Levels>` và `<Level>` (`src/components/levels.tsx`), trang Lộ trình có `Roadmap`, năm trang lĩnh vực dùng `<Roadmap field="..." />`. Trang chủ và blog có `Footer` (`src/components/shell/footer.tsx`), trang bài học không có vì đã có mục lục và link bài trước, bài sau, thanh trên cao 64px (`--shell-header`) là menu theo nhóm (`navigation-menu` của Base UI): `HomeNav` gióng theo cột nội dung trang chủ, cột này có hai đường kẻ dọc (`src/components/home/column.ts`), terminal nối liền hai đường đó. Nền đầu trang là `CharacterField`, tự viết theo ý tưởng Matrix Trail của Aceternity UI: bản gốc thuộc gói trả phí nên không chép mã. Lưới gợn sóng, terminal nghiêng và gạch chéo đã thử rồi bỏ, `DocsNav` gióng theo sidebar, sidebar chỉ hiện mảng đang mở, trên điện thoại có nút đổi mảng trong mục lục. Nút ngôn ngữ và sáng/tối nằm ở chân sidebar (trang bài học) và cột đầu của chân trang (các trang khác), không để trên header cho khỏi chật (chủ dự án chốt 2026-12-29), chữ giao diện tiếng Việt, tìm kiếm tĩnh.
- **Page Actions** ở đầu mỗi trang: chép Markdown, mở trong GitHub, ChatGPT, Claude và các công cụ khác. Component của Fumadocs, chữ tiếng Việt trong `src/messages/vi.ts`.
- **Ask AI:** đang tạm khóa từ ngày 2026-12-28 theo yêu cầu chủ dự án: nút bị ẩn, `POST /api/chat` trả 503 và không gọi model. Mở lại bằng `askAiEnabled = true` trong `src/lib/shared.ts`. Khi mở: nút Hỏi AI ở mọi trang bài học. Giao diện trong `src/components/ai` do Fumadocs CLI sinh ra, route là `src/app/[lang]/api/chat/route.ts`: tìm bài học bằng FlexSearch, gọi model qua OpenRouter, có giới hạn độ dài. Đã thử với model thật trên production: hỏi nội dung bài, tóm tắt trang, hỏi tiếp, hỏi ngoài lề.
- **Blog:** `content/blog`, dữ liệu ở `src/lib/blog.ts` và `blogPosts` trong `src/lib/source.ts`, giao diện ở `src/components/blog`. Bắt đầu từ bộ blog của Fumadocs CLI, chỉnh theo theme. Bản nháp bị lọc ở nguồn nên không vào RSS, sitemap, ảnh chia sẻ hay Hỏi AI. Trang chủ hiện ba bài mới nhất, chưa có bài thì ẩn. Cách viết nằm trong `README.md`.
- **Tin tức:** `/news` và `/news/<ngày>`. Dữ liệu là YAML, bản gốc tiếng Anh trong `content/news`, bản Việt trong `content/translations/vi/news`, không phải MDX, vì nội dung lấy từ web thì không được chạy code. `src/lib/news.ts` kiểm tra số tin, nhãn, nguồn, và bắt tin về model phải có nguồn chính thức. Giao diện ở `src/components/news`. Tin không vào tìm kiếm, Hỏi AI và RSS. Quy trình viết tin là skill `.claude/skills/daily-news`.
- **Tìm, lọc, phân trang:** `src/lib/list-filter.ts` và `src/components/list-filter`, dùng chung cho `/blog`, trang nhãn và `/news`. Lọc ở server nên các trang này dựng theo từng request. Tìm không phân biệt dấu và hoa thường, mỗi từ phải khớp từ đầu một từ, blog tìm cả nội dung bài. Tham số sai thì bỏ qua. Blog chưa có bài thì không hiện thanh lọc.
- **RSS, sitemap, metadata:** `/blog/rss.xml` dùng gói `feed`, `src/app/sitemap.ts`, `src/app/robots.ts`. Địa chỉ site ghi trong `src/lib/site-url.ts`, không dùng `VERCEL_PROJECT_PRODUCTION_URL` vì biến đó trả về tên miền ngắn nhất, tức là bản không có `www`. Mọi trang tạo metadata bằng `createMetadata` hoặc `createListMetadata` (`src/lib/metadata.ts`), vì Next.js thay cả khối `openGraph` và `alternates` của layout chứ không gộp. Trang kết quả tìm và lọc có `noindex`. Tiêu đề bài học kèm tên dự án và tên mảng (`src/lib/docs-trail.ts`), vì các dự án có trang trùng tên. JSON-LD: `WebSite` và `Organization` ở trang chủ, `BreadcrumbList` và `Article` ở bài học, `BlogPosting` ở blog (`src/lib/article-json-ld.ts`). Dùng `Article` vì Google không đọc `TechArticle`.
- **SEO:** Sau khi mở tiếng Anh (2026-12-29) đã quét 412 trang trên production: canonical, hreflang hai chiều, sitemap, `lang`, Open Graph và JSON-LD đều đúng. Tiêu đề kể cả "| Enter SWE" không quá 70 ký tự; trang dự án có tên ghép quá dài thì đặt `seoTitle`. `seoTitle` trong frontmatter là tiêu đề cho công cụ tìm kiếm và link chia sẻ, `title` vẫn dùng cho menu và đầu trang. Không có `seoTitle` thì ghép từ tên bài, dự án và mảng. `description` khoảng 90 đến 160 ký tự, không trùng nhau. `lastmod` của sitemap lấy từ commit gần nhất của file; Vercel chỉ clone khoảng 10 commit nên `scripts/full-history.mjs` tải đủ lịch sử trước khi build, từ repo công khai. Repo chuyển sang riêng tư thì bước này sẽ lỗi. Blog chưa có bài thì `noindex` và không vào sitemap.
- **Hình OG:** `src/components/og`, route ở `src/app/[lang]/og`, dựng lúc build bằng `next/og`. Font là gói `@fontsource` bản 5, vì bản 6 chỉ còn WOFF2 mà `next/og` không đọc được. Chữ có dấu phải nằm ở một họ font riêng, nếu không thì bị lấy nhầm độ đậm.
- **Khung đa ngôn ngữ** (2026-12-29):
  - Mọi trang nằm dưới `src/app/[lang]`. Ngôn ngữ gốc không có tiền tố nhờ `rewrites` trong `next.config.ts`. Không dùng `createI18nMiddleware` của Fumadocs, vì nó gọi một function cho mỗi request.
  - `src/lib/languages.ts` là danh sách ngôn ngữ duy nhất: `defaultLanguage` là ngôn ngữ ở gốc, `publishedLanguages` là ngôn ngữ hiện trên production. Bản preview và máy cá nhân hiện mọi ngôn ngữ trong danh sách, nên merge được khi chưa dịch xong.
  - Bản gốc tiếng Anh ở `content/docs`, `blog`, `news`. Bản Việt ở `content/translations/vi` với cùng đường dẫn. Các bài có trước ngày 2026-12-30 vốn viết bằng tiếng Việt rồi dịch sang Anh. Mỗi ngôn ngữ một `loader` riêng, nên menu, tìm kiếm, sitemap và `llms.txt` chỉ có trang của ngôn ngữ đó.
  - Chữ giao diện ở `src/messages`, thiếu chữ thì `types:check` báo lỗi. Server Component đọc bằng `getCurrentSite()`, route handler bằng `getRouteSite(params)`, Client Component bằng `useSite()`.
  - `generateStaticParams` của trang dưới `[lang]` phải dùng `pageParams`: nếu một ngôn ngữ trả danh sách rỗng, Next.js bỏ mọi trang của tất cả ngôn ngữ mà build vẫn đạt.
  - Link trong bài viết không kèm ngôn ngữ (`/docs/java`). `resolveContentLink` mở trang cùng ngôn ngữ, hoặc bản Việt khi chưa dịch.
  - Client Component lấy đường dẫn từ `fumadocs-core/framework`, không phải `next/navigation`, vì trang của ngôn ngữ gốc được dựng ở `/vi/...` nhưng mở ở `/...`.
  - `pnpm translations status` liệt kê bản dịch thiếu và cũ, `check` so cấu trúc với bản gốc, `stamp` ghi lại phiên bản nguồn vào `i18n/translations.json`. Cách dịch nằm trong skill `translate-content`.
  - Thêm ngôn ngữ: `languages.ts`, `src/messages`, `i18n/glossary`, khóa mới trong `i18n/translations.json`, và tên mục bài học trong `scripts/check-lessons.mjs`.
  - Bản tiếng Anh đã dịch đủ 227 file ngày 2026-12-29: Sonnet dịch, Opus rà từng nhóm, rồi thống nhất từ ngữ theo `i18n/glossary/en.md`. Chủ dự án cho merge vào `main` ngày 2026-12-29. Bài tiếng Anh tối đa 1.440 từ, bản Việt 1.200 (`maxWords` trong `scripts/check-lessons.mjs`).
  - Tiếng Anh ở gốc, tiếng Việt ở `/vi` (branch `feat/english-root`, 2026-12-29). Link cũ mở bản Anh. Người đọc ở múi giờ Việt Nam được gợi ý bản Việt dù trình duyệt đặt tiếng Anh, tới khi họ tự chọn ngôn ngữ (`src/lib/language-choice.ts`).
  - `java` phải đứng trước `spring-boot` trong `content/docs/meta.json`: menu Spring Boot có link tới `/docs/java`, Fumadocs lấy mục tìm thấy đầu tiên nên trang Java từng hiện menu Spring Boot.
- **Component diagram** `<Uml>` trong `src/components/uml`.
- **Component bài học** trong `src/components/lesson.tsx`: `Exercise`, `Hint`, `Solution`, `LinkGrid`, `LinkCell`.
- **Ôn tập:** câu hỏi ở `content/quizzes`, bản Việt ở `content/translations/vi/quizzes`, cùng đường dẫn với bài học. `src/lib/quiz.ts` kiểm tra và chấm, `src/components/quiz` là giao diện, `POST /api/quiz` trả kết quả từng câu. Trang chỉ gửi câu hỏi và lựa chọn cho trình duyệt. `pnpm quizzes:check` chạy cuối `pnpm build`, quét các file trình duyệt tải được để tìm lời giải thích bị lộ.
- **Trang lộ trình:** `/docs`, `/docs/backend`, `/docs/frontend` trả lời câu hỏi của người mới (là gì, học theo chặng nào, chọn gì, dự án gì). Không ghi số tháng học vì nguồn chính thức không có, dùng mốc "làm được gì". Số liệu lấy từ khảo sát Stack Overflow 2026, cần cập nhật khi có bản mới. Bảng tối đa ba cột để đọc được trên điện thoại.
- **Nội dung:** Lộ trình (2 trang), SDD (7 trang), và Spring Boot gồm giới thiệu, cài môi trường, Fresher (tổng quan, 9 bài, 11 trang dự án), Junior (tổng quan, 11 bài, 11 trang dự án), Middle và Senior (mỗi level: tổng quan, 12 bài, 11 trang dự án).
- **Mảng ngôn ngữ:** Java (`content/docs/java`, ví dụ ở `projects/java-exercises`) và JavaScript và TypeScript (`content/docs/javascript`, ví dụ ở `projects/javascript-exercises`), mỗi mảng 6 bài, không cần database.
- **Dự án Fresher** `projects/fresher-library-api`: source, test, migration, và `specs/001-library-loans`.
- **Bài thực hành** `projects/fresher-exercises`: package `examples` là code được giải thích trong bài, các package còn lại là lời giải.
- **Dự án Junior** `projects/junior-clinic-api`: đăng nhập JWT, phân quyền theo role và chủ sở hữu, nhắc lịch, Dockerfile, workflow CI, và `specs/001-appointments`.
- **Bài thực hành Junior** `projects/junior-exercises`: cùng cách chia như Fresher. Bảng ánh xạ bài học với package nằm trong README của nó.
- **Dự án Middle** `projects/middle-ticket-api`: bán vé, chia module bằng Spring Modulith, OIDC, Redis, Kafka, outbox, circuit breaker, trace, thử tải bằng Gatling, và `specs/001-ticket-sales`.
- **Identity provider để phát triển** `projects/middle-idp`: Spring Authorization Server, cổng 9000, có trang lấy token. Dùng cho bài 1 và dự án. Không dành cho môi trường thật.
- **Bài thực hành Middle** `projects/middle-exercises`: cùng cách chia như trên. Có thêm `sql/seed.sql` và hai kịch bản Gatling cho bài 5 và bài 11.
- **Dự án Senior** `projects/senior-delivery-platform`: một project Maven nhiều module gồm ứng dụng cũ, ba service, gateway, starter, hợp đồng Pact, manifest Kubernetes, cảnh báo và runbook, ADR, và `specs/001-split-monolith`. Module `system-tests` chạy các file jar thật: chuyển đổi khi có tải, gây lỗi, thử tải.
- **Bài thực hành Senior** `projects/senior-exercises`: hai starter, module `lessons`, và các file `docs`, `k8s`, `ops`. Bài 5 tới bài 9 còn giải thích code của dự án.
- **`middle-idp`** có thêm audience `delivery`, tài xế, nhân viên vận hành và client `tracking-service` cho level Senior.
- **Tải source:** `scripts/archive.mjs` đóng gói các dự án mẫu (danh sách `PROJECTS` trong file đó) vào `public/downloads` khi `pnpm build`. Nó lấy từ commit `HEAD`, nên phải commit trước thì file zip mới có thay đổi mới nhất.

- **Code mẫu tiếng Anh:** chủ dự án duyệt và cho merge ngày 2026-12-29. Mọi chuỗi, test, README và đặc tả trong `projects/` đã sang tiếng Anh, bài học tiếng Việt trích đúng chuỗi mới. Đặc tả, kế hoạch, danh sách việc và kênh realtime của các dự án nay viết thẳng trong trang, nên sửa đặc tả thì sửa cả trang và file trong dự án. Số đo của mảng Agent Skills lấy từ lúc câu mẫu còn là tiếng Việt, chưa đo lại.

## 4. Mức độ kiểm chứng

| Phần | Đã kiểm tra | Chưa kiểm tra |
|---|---|---|
| Site | `lint`, `types:check`, `build` đạt; mọi link nội bộ đúng; xem ảnh chụp tối, sáng, mobile; hộp phóng to, menu mobile, tìm kiếm tiếng Việt có dấu và không dấu | `npx impeccable detect` |
| Tin tức | Schema chặn đúng: quá bảy tin, thiếu nguồn, nguồn lạ hoặc giả tên miền, `http`, repo GitHub bất kỳ, tin model chỉ có nguồn báo, tên file không phải ngày. Widget hiện đủ chín mã, theo nền sáng và tối. Trang không tràn ở 320px | Lịch chạy, tạo PR bằng `gh`, và cả skill `daily-news` chạy từ đầu tới cuối: số ngày 2026-12-28 được viết tay theo các bước chọn và viết của skill |
| Code Java | `mvn verify` đạt với JDK 25 (biên dịch cho Java 21) và PostgreSQL 17.12: 32 test ở `fresher-exercises`, 23 ở `fresher-library-api`, 52 ở `junior-exercises`, 52 ở `junior-clinic-api`, 46 ở `middle-ticket-api`, 72 ở `middle-exercises`, 3 ở `middle-idp`, 121 ở `senior-delivery-platform`, 58 ở `senior-exercises`. Đã chạy hai ứng dụng Fresher, `junior-clinic-api`, và cả luồng mua vé qua `middle-idp`. Thử tải đạt mục tiêu của đặc tả, số đo trong bài lấy từ các lần chạy này. Các test về song song của Middle đã được thử bằng cách phá code: test đều đỏ Với Senior: test chuyển đổi khi có tải đạt bốn lần liên tiếp, thử tải đạt SLO. Đã phá thử khóa bàn giao, khóa của projection, phép cộng điểm và tên một trường message: test đều đỏ . Đã chạy hệ thống Senior theo README cùng `middle-idp`: nạp ví, đặt đơn, lấy hàng, giao, theo dõi | Chạy bộ test bằng JDK 21 (các image thì đã biên dịch và khởi động bằng JDK 21) |
| Testcontainers, Docker | Ngày 2026-12-28, Docker Desktop 4.103: `mvn verify` không đặt profile đạt đủ 457 test của chín dự án, với PostgreSQL, Kafka và Redis thật. `docker build` đạt cho ba dự án có một image và năm module của `senior-delivery-platform`. Cả tám image khởi động được; image của Senior chạy với hệ thống file chỉ đọc, UID 10001, bỏ mọi capability và 768 MB. Trace và metric của `middle-ticket-api` và trace của gateway Senior tới Grafana | Image chạy cùng nhau trong một cluster |
| Bài tập sau khi viết lại | Ngày 2026-12-29, trên branch đã gộp: 34 test ở `java-exercises`, 75 ở `javascript-exercises`, 79 ở `fresher-exercises`, 90 ở `junior-exercises`, 94 ở `middle-exercises`, 87 ở `senior-exercises`, 81 ở `node-fresher-exercises`, 64 ở `node-junior-exercises`, 99 ở `node-middle-exercises`. Các số này thay cho số test của bộ bài tập ở dòng trên và ở mục 5. 169 trang của bốn mảng không tràn ở bề ngang 1280px và 375px | Workflow CI trong bài Docker và CI chưa chạy trên GitHub. Gatling và `k6 run` không qua Docker chưa chạy lại |
| Code mẫu tiếng Anh | Ngày 2026-12-29: mọi bộ test của các dự án Java và Node.js đạt với PostgreSQL, Redis và Kafka thật. `solution/renewal.patch` áp được và đạt 33 test. Opus đã đọc lại toàn bộ thay đổi | Docker image, trang HTML của `middle-idp` và `node-middle-auction-api`, Gatling chưa chạy lại |
| Bản dịch tiếng Anh | Ngày 2026-12-29: `translations check` không lỗi, mọi bài đạt `lessons:check --links`, build 1.249 trang. 412 trang trong sitemap đều mở được, link nội bộ đúng ngôn ngữ, hreflang hai chiều. Sau khi sửa code: `mvn verify` của `middle-ticket-api` và 75 test của `javascript-exercises` đạt | Người bản ngữ chưa đọc. Chưa xem bằng mắt mọi trang và mọi diagram. Chưa chạy lại test của `node-middle-exercises` (chỉ đổi chữ in ra, `tsc` đạt) |
| Kubernetes, cảnh báo | `kubectl apply --dry-run=server --validate=strict` đạt với `senior-delivery-platform/k8s` và hai file trong `senior-exercises/k8s`, trên Kubernetes 1.36.1. `promtool check rules` đạt với hai file `ops/alerts.yaml`; tên metric trong file của Senior có thật trên service đang chạy. `promtool test rules` với dữ liệu giả: `OrdersFailFast`, `ServiceMissing`, `RefundsStuck`, `MessagesGivenUp`, `TrackingSlow`, `TrackingStale` kêu đúng (file test không lưu trong repo) | Deploy thật lên cluster; các cảnh báo `OrdersFailSlowly`, `TrackingFailsFast`, `TrackingFailsSlowly` và cảnh báo của `senior-exercises` mới kiểm tra cú pháp |
| CI | | Các workflow `ci.yml` nằm trong thư mục của từng dự án mẫu, nên GitHub không chạy chúng ở repo này: nó chỉ đọc `.github/workflows` ở gốc |
| Database | Migration và các file `sql/` chạy trên PostgreSQL 17.12 cài trực tiếp. `docker compose up -d` đạt cho cả tám `compose.yaml`; hai dự án Fresher đạt đủ test với database đó, năm dự án còn lại chạy được ứng dụng, `senior-exercises` chỉ kiểm tra database vì không có ứng dụng để chạy | |

## 5. Việc tiếp theo, theo thứ tự

1. Senior đã duyệt và merge vào `main`. `main` đã được đẩy lên `github.com/letrucdev/enterswe`, remote `origin` dùng host SSH `github-letrucdev`. Nội dung đã được review và 15 lỗi tìm được đã sửa, mỗi lỗi có test, trừ biểu thức của các cảnh báo (đã thử bằng `promtool`, xem mục 4).
2. Khung Backend Academy (tên lúc đó) đã được chủ dự án xem và merge vào `main` ở máy ngày 2026-12-28, đã đẩy lên GitHub cùng ngày. Đẩy `main` là đưa site mới ra production trên Vercel.
3. Chặng 1 của Enter SWE đã được chủ dự án xem và merge vào `main` ở máy ngày 2026-12-28, đã đẩy lên GitHub cùng ngày. Repo GitHub đã đổi tên thành `enterswe`, `origin` và `repositoryUrl` trong `src/lib/shared.ts` đã theo tên mới. Dự án Vercel cũng đã đổi tên thành `enterswe`, địa chỉ production giữ nguyên.
4. Chặng 2: trang tin tức đã merge vào `main` ở máy ngày 2026-12-28, đã đẩy lên GitHub cùng ngày. Lịch `enter-swe-daily-news` trong app Claude chạy khoảng 8 giờ 13 mỗi sáng từ ngày 2026-12-29, gọi skill `daily-news`; `gh` đã cài và đăng nhập `letrucdev`. Còn lại: xem lần chạy đầu, vì phần tạo worktree, đẩy nhánh và mở PR chưa chạy lần nào.
5. Mảng AI Agent trong phát triển (`content/docs/ai-agent`, 8 bài và bài thực hành) đã viết, chủ dự án duyệt và đưa lên production ngày 2026-12-28. Quyết định đã chốt:
   - Viết AI Agent trước Agent Skills, đúng thứ tự học ở trang AI.
   - Ví dụ dùng Claude Code, chỗ Codex khác thì có bảng đối chiếu theo tài liệu chính thức. Phần Codex chưa chạy thử vì máy không cài.
   - Thực hành là gia hạn phiếu mượn trên `fresher-library-api`. Đặc tả, cấu hình mẫu và lời giải nằm ở `projects/ai-agent-loan-renewal`. Dự án Fresher không đổi, lời giải là một patch: sửa dự án Fresher thì phải áp thử lại patch và chạy `mvn verify`.
   - Cấu hình mẫu nằm ở thư mục `claude`, không phải `.claude`, để nó không có hiệu lực trong repo này.
6. Mảng Agent Skills (`content/docs/agent-skills`: sáu bài, thực hành, danh mục) đã viết, chủ dự án duyệt và đưa lên production ngày 2026-12-29.
   - Skill mẫu `add-migration` nằm ở `projects/agent-skills-migration`. Số dòng các bảng trong đó là giả định.
   - Số đo trong bài 3 và bài 5 là số thật, chạy ngày 2026-12-29 bằng Claude Code với Sonnet, hai lượt. Sửa `SKILL.md` thì phải đo lại hoặc bỏ số.
   - Danh mục đọc từ `src/data/agent-skills.json`. Repo `agent-skills` đổi thì chạy `pnpm skills`; build lỗi nếu có skill chưa được giới thiệu trong `catalog.mdx`.
   - Đã kiểm chứng: với cấu hình mặc định, `CREATE INDEX CONCURRENTLY` qua Flyway làm ứng dụng treo lúc khởi động, không báo lỗi. Cần `spring.flyway.postgresql.transactional-lock: false`.
7. Viết mảng Node.js trên branch `feat/node-track`. Làm và duyệt từng level. Level Fresher đã viết xong ngày 2026-12-29 (chín bài, dự án), chủ dự án đã duyệt đưa lên production. Level Junior với NestJS đã viết xong ngày 2026-12-29 (mười hai bài, dự án), chủ dự án đã duyệt đưa lên production. Chủ dự án đã chốt ngày 2026-12-29:
   - **Level**: Fresher dùng Express 5, từ Junior dùng NestJS 12. Fresher, Junior, Middle đầy đủ, mỗi level một dự án. Senior ngắn: chỉ phần riêng của Node.js, phần chung liên kết sang bài Senior của Spring Boot.
   - **Dữ liệu**: TypeORM 1.1 với PostgreSQL. Fresher viết SQL thật trước khi dùng ORM.
   - **Dự án**: Fresher làm lại Mượn trả sách, Junior làm lại Đặt lịch khám, theo đặc tả và OpenAPI đã có. Middle là Đấu giá trực tuyến, xem mục riêng bên dưới.
   - Đề xuất phiên bản, chưa hỏi chủ dự án (tra npm ngày 2026-12-29): Node.js 26 LTS, TypeScript 6.0, ESM, Vitest 5, adapter Express của NestJS. Chưa dùng TypeScript 7 vì `typescript-eslint` mới nhận dưới 6.1.
   - Đã chạy thử ngày 2026-12-29 với Node.js 26.13, TypeScript 6.0.3, TypeORM 1.1.4, Vitest 5.1, NestJS 12.7, Express 5.3 và PostgreSQL 17. Bộ này dùng được. Các điều phải theo:
     - `node src/main.ts` báo lỗi cú pháp ở decorator. Chạy bằng `tsc` rồi `node dist/main.js`. `EntitySchema` không cần biên dịch, nhưng ít gặp hơn decorator.
     - `tsconfig.json` bật `experimentalDecorators`, `emitDecoratorMetadata` và bao gồm cả `src` lẫn `test`; `tsconfig.build.json` chỉ có `src`. Thiếu `test` thì decorator trong file test bị biên dịch theo chuẩn mới và lỗi.
     - Đổi `tsconfig.json` xong phải chạy `npx vitest --clearCache`, vì Vitest 5 giữ bản biên dịch cũ.
     - `@Check` và `@Index({ unique: true, where })` tạo đúng ràng buộc. Nhưng đổi biểu thức mà giữ tên thì `migration:generate` báo không có thay đổi, và phần `down` nó sinh ra đảo thứ tự cột của index. Vì vậy migration viết SQL bằng tay, `synchronize: false`.
     - `migration:generate` còn đòi xóa index chỉ có trong SQL mà entity không khai báo.
     - Với `verbatimModuleSyntax`, sửa file migration thành `import type { MigrationInterface, QueryRunner }`.
     - `save()` không báo lỗi khi ghi đè bản cũ dù có `@VersionColumn`. Bài về khóa phải tự kiểm tra version hoặc dùng khóa dòng.
     - Khóa `pessimistic_write` và `skip_locked` chạy đúng: mười người mượn một bản thì chỉ một người được. Cột `bigint` trả về chuỗi.
   - Dự án mẫu Fresher `projects/node-fresher-library-api` đã xong ngày 2026-12-29. Đặc tả, user flow, database và hợp đồng API dùng chung trang của Spring Boot. Ví dụ và lời giải của bài học nằm ở `projects/node-fresher-exercises` (33 test, PostgreSQL ở cổng 5434). `npm run verify` đạt 38 test trên Windows và trong `node:26-alpine` với PostgreSQL 17.
     - Dùng chung `spec.md` và `openapi.yaml` với bản Spring Boot. Đã gửi 42 request giống nhau tới cả hai bản: mã trạng thái chỉ khác ở `DELETE` sai phương thức (404, bản Java là 405). Bản Express trả thêm `instance`, và có `code`, `errors` cho lỗi ở tham số URL.
     - Mọi `@Column` ghi rõ `type`, nên dự án này không bật `emitDecoratorMetadata`. NestJS ở Junior thì cần bật.
     - Test hai request bằng `Promise.all` vẫn đạt khi bỏ khóa. Test khóa phải tự giữ khóa rồi mới commit, như `requestDuringLoan`. Nên dạy điều này trong bài kiểm thử.
     - `tsconfig.json` và `eslint.config.mjs` của site loại thư mục `projects`, vì Vercel không cài thư viện của các dự án mẫu.
     - Chạy test khi cổng 5432 bận: đặt `TEST_DATABASE_URL`.
   - Dự án mẫu Junior `projects/node-junior-clinic-api` đã xong ngày 2026-12-29. `npm run verify` đạt 66 test trên Windows với Testcontainers. Quyết định thiết kế nằm trong `plan.md` của dự án.
     - Đăng nhập và phân quyền giữ như đặc tả đã duyệt: JWT 15 phút, refresh token dùng một lần sống 7 ngày, phân quyền theo vai trò và chủ sở hữu. Phần token và băm mật khẩu dùng thư viện chính thức `@nestjs/authentication` 1.1, chỉ tự viết chỗ lưu refresh token trong PostgreSQL. Chỗ lưu này chạy qua bộ test hợp đồng của thư viện (`@nestjs/authentication/testing`).
     - Dùng chung `spec.md` và `openapi.yaml` với bản Spring Boot. Đã gửi 112 request giống nhau tới cả hai bản. Mã trạng thái chỉ khác khi gọi sai phương thức HTTP (404, bản Java là 405) và khi người không đủ quyền gửi dữ liệu sai (403, bản Java là 400). Phần khác còn lại là nội dung của các lỗi 400, 401, 403.
     - Đã thử bỏ từng quy tắc quan trọng trong 16 bản sao của dự án (index, constraint, khóa, version, vai trò, chủ sở hữu, múi giờ): lần nào cũng có test đỏ.
     - Cần Node.js 26 vì dùng `Temporal`. Hai bản cùng khởi động trên database trống thì một bản báo lỗi migration rồi tự thử lại.
     - NestJS 12 là ESM, chạy được với `emitDecoratorMetadata` cả trong `tsc` lẫn Vitest. Lớp được tiêm phải import dạng giá trị, không dùng `import type`.
     - Ví dụ và lời giải của bài học nằm ở `projects/node-junior-exercises` (24 test, Testcontainers). Mỗi file test sao chép một database từ database mẫu, nên các file chạy song song. Đã thử phá mười chỗ trong lời giải: mỗi chỗ đều có test đỏ.
     - Số đo trong bài 7 là số thật từ `sql/explain.sql` (200.000 dòng, PostgreSQL 17, ngày 2026-12-29). Sửa file này hoặc index của `sale` thì phải đo lại.
     - `smoke-test.sh` ở bài 12 đã chạy với image đúng và ba image cố ý làm hỏng.
     - `docs.nestjs.com` trả 200 cho mọi đường dẫn. Muốn kiểm tra link thì đối chiếu với các file `*.routes.ts` của repo `nestjs/docs.nestjs.com`.
     - Workflow CI của dự án mẫu chưa chạy trên GitHub.
   - **Level Middle: Đấu giá trực tuyến.** Chủ dự án đã chốt ngày 2026-12-29, làm trên branch `feat/node-middle`:
     - **Phạm vi**: người bán mở phiên, nhiều người trả giá, giá hiện ngay, phiên tự đóng, người thắng được chốt và trả tiền. Có người trả giá trong 2 phút cuối thì phiên kéo dài thêm. Không làm trả giá tự động.
     - **Tiền cọc**: phải đặt cọc mới được trả giá, mức cọc là 10% giá khởi điểm. Phiên đóng thì người thua được hoàn, người thắng được trừ cọc vào tiền mua. Người thắng không trả trong 24 giờ thì mất cọc cho người bán, và người trả giá cao thứ hai được mời một lần với giá của họ, cũng có 24 giờ. Người này từ chối thì không mất cọc, phiên kết thúc không thành.
     - **Phân quyền**: ai đăng nhập cũng bán và mua được, chỉ sửa được phiên của mình, không trả giá cho phiên của mình. Vai trò `ADMIN` lấy từ Keycloak, được hủy phiên vi phạm.
     - **Công nghệ**: Keycloak làm identity provider (OIDC), Socket.IO với Redis adapter, BullMQ cho việc hẹn giờ và thử lại, Kafka cho sự kiện, `@nestjs/outbox` cho outbox. Kafka dùng `kafkajs` qua transport của NestJS; chủ dự án chọn dù biết thư viện không ra bản mới từ 2023, nên bài Kafka phải nói rõ điều này.
     - **Bài học**: 14 bài: OIDC; ranh giới module; DDD cơ bản; WebSocket; thời gian thực trên nhiều server; cache; hiệu năng truy vấn; khóa và isolation; BullMQ; Kafka; outbox; resilience và rate limit; observability; thử tải bằng k6 và event loop. Thứ tự có thể đổi khi viết.
     - Source kèm sẵn một trang HTML tối giản để mở hai cửa sổ và xem giá đổi. Người học không phải viết frontend.
     - Phiên bản tra ngày 2026-12-29: NestJS 12.7.6, Socket.IO 4.8.4, `@socket.io/redis-adapter` 8.3.0, BullMQ 6.9.3, `@nestjs/bullmq` 12.1.0, `kafkajs` 2.2.4, `@nestjs/outbox` 1.0.1, `@nestjs/cache-manager` 12.0.6, `@nestjs/throttler` 6.8.0, `cockatiel` 4.0.0, `opossum` 10.0.0, `ioredis` 6.2.0, `bullmq-otel` 2.0.2, Testcontainers 12.2.4, Keycloak 26.8.4, k6 2.4.0. Image dùng như Middle Spring Boot: PostgreSQL 17, Redis 8, Kafka 4.4.0, `grafana/otel-lgtm` 0.44.0.
     - **Đã chạy thử sáu điểm rủi ro ngày 2026-12-29**, trên Windows với Node.js 26.13, Kafka 4.4, Redis 8, PostgreSQL 17 và Keycloak 26.8.4 trong Docker. Bộ công nghệ đã chốt dùng được. Code thử đã bỏ. Các điều phải theo:
       - **Kafka**: `kafkajs` 2.2.4 gửi và nhận được với Kafka 4.4. Node.js in `TimeoutNegativeWarning` từ `requestQueue` của thư viện, 300 lần gửi chỉ in một lần và không thấy ảnh hưởng gì; bài Kafka phải nói trước để người học khỏi lo. Consumer thay nhau nhận partition thì thư viện ghi vài log ERROR dù vẫn chạy đúng. Tạo topic trước bằng admin client.
       - **Outbox**: `PostgresOutboxStore` với `fromTypeOrm(dataSource)` ghi sự kiện trong cùng transaction TypeORM. Rollback thì không có sự kiện nào. 400 lượt trả giá qua hai relay và hai consumer: gửi đủ 400, không sai thứ tự trong từng phiên. Tắt Kafka thì trả giá vẫn ghi được, Kafka chạy lại thì sự kiện tới đủ và đúng thứ tự. `ClientProxyTransport` mặc định đã dùng `key` của sự kiện làm khóa của record. Consumer có thể nhận lại sự kiện cũ, nên phải dùng `OutboxInbox`.
       - **Đóng phiên**: PostgreSQL quyết định, BullMQ chỉ đánh thức. Lượt trả giá chỉ sửa `ends_at`, không đụng tới job. Job chạy thì khóa dòng phiên; `ends_at` còn ở tương lai thì `moveToDelayed` rồi ném `DelayedError`, đã qua thì đóng. 60 phiên bị trả giá sát giờ đóng: mỗi phiên đóng đúng một lần, không phiên nào đóng sớm, trễ nhất khoảng 100 ms. Không dời job từ lượt trả giá: khi job đang chạy, `changeDelay` và `remove` báo lỗi, còn `add` trùng `jobId` bị bỏ qua mà không báo gì.
       - Redis mất dữ liệu thì job đóng phiên mất theo. Cần thêm một lượt quét định kỳ trong PostgreSQL để đóng các phiên đã quá giờ.
       - **Khóa**: khóa dòng phiên bằng một câu `FOR UPDATE` riêng, rồi mới đọc giá cao nhất bằng câu sau. Gộp `max()` vào chính câu `FOR UPDATE` thì đọc phải dữ liệu cũ: 30 lượt trả giá cùng lúc chỉ ra 4 mức giá khác nhau, tách hai câu thì đủ 30. Dùng ví dụ này cho bài khóa và isolation.
       - **Keycloak**: không cần `jose`. `JwtBearerProvider` của `@nestjs/authentication` nhận `jwks`, `issuer` và `audience`, và đọc cả `handshake.auth.token` của Socket.IO. Token sai audience, sai chữ ký hoặc thiếu token đều bị 401. Vai trò nằm ở `realm_access.roles`. Realm phải có audience mapper cho API.
       - **Bắt tay Socket.IO**: guard toàn cục chỉ chặn từng message, người không có token vẫn mở được kết nối. Gọi `WsAuthenticator.authenticateConnection(client)` trong `handleConnection`, và hẹn giờ ngắt kết nối theo `exp` của token.
       - **Nhiều server**: Redis adapter chuyển được message giữa hai server. Qua bộ cân bằng tải chia lần lượt, không có sticky session: cấu hình mặc định (polling trước) hỏng cả 6 lần thử, chỉ dùng `websocket` thì được cả 6. Client đặt `transports: ['websocket']`.
       - **Redis dừng**: người xem cùng server vẫn nhận giá, người xem ở server khác thì không. Số message mất lúc này không đoán trước được (từ 1 tới khoảng 1.000 trên 1.460, mỗi cấu hình đo một lần), nên client phải tải lại giá qua REST khi kết nối lại và định kỳ. Với package `redis`, Redis dừng đúng lúc đang gửi làm **cả tiến trình Node.js dừng** vì adapter không bắt lỗi của `publish`. Dùng `ioredis` với cấu hình mặc định cho adapter: cùng phép thử, tiến trình vẫn chạy. Tắt `enableOfflineQueue` thì phải tự bắt lỗi của `publish`; dự án làm cách này (`LossyPublisher`).
       - **Trace**: `instrumentation-nestjs-core` 0.74.0 đã ghi được span trên NestJS 12, tài liệu NestJS chưa cập nhật chỗ này. Ứng dụng ESM phải chạy với `--experimental-loader=@opentelemetry/instrumentation/hook.mjs --import ./dist/otel.js`; thiếu cờ đầu thì span bị thiếu và consumer Kafka không có trace.
       - Trace đứt ở outbox vì relay gửi sự kiện ở ngoài request. Cách nối: lưu `traceparent` vào `headers` khi gọi `outbox.add`, rồi bọc `publish` của transport bằng `context.with(propagation.extract(...))`. BullMQ dùng `bullmq-otel` 2.0.2, truyền cho cả queue lẫn `@Processor`. Làm vậy thì request, job BullMQ và consumer Kafka nằm chung một trace. Các lần relay đọc outbox tạo rất nhiều trace nhỏ, cần lọc bớt.
       - Ứng dụng của dự án đã chạy trong container Linux và đăng nhập được bằng trình duyệt với Keycloak (Authorization Code, PKCE). Bộ test chưa chạy trên Linux.
     - **Dự án `projects/node-middle-auction-api` đã xong ngày 2026-12-29.** Đủ `spec.md`, `openapi.yaml`, `realtime.md`, `plan.md`, `tasks.md`, code, test, trang HTML, Docker và CI.
       - **Test**: 29 unit test và 61 integration test với PostgreSQL, Redis, Kafka thật. Phá thử bốn chỗ (khóa dòng phiên, giờ hỏi sau khi khóa, inbox, đăng nhập Socket.IO) thì test đều báo lỗi.
       - **Đo trên Windows**, một server, k6 và dịch vụ chung một máy: 200 lượt đọc và 50 lượt trả giá mỗi giây trong 40 giây, không request nào lỗi, p95 đọc 3,4 ms, p95 trả giá 13 ms. 1.000 người theo dõi, 40 lượt trả giá: đủ 40.000 tin, p95 31 ms.
       - **Trace** nối từ request qua SQL, outbox, Kafka tới Socket.IO, đã xem trong Tempo.
       - **Cổng thanh toán giả** phải bật bằng `AUCTION_FAKE_PAYMENTS=true`, production không cho dùng.
       - Địa chỉ JWKS phải là HTTPS, trừ khi ở cùng máy. Ứng dụng trong container không gọi được `http://keycloak:8080`.
       - Máy của chủ dự án có chương trình khác giữ cổng 8080 và 8081. Khi chạy thử phải đổi `PORT` và địa chỉ của client `auction-web`.
       - `kafkajs` đợi topic có sẵn mới subscribe được. Server khởi động khi Kafka ngừng vẫn nhận trả giá, consumer thử lại mỗi 5 giây.
       - Giới hạn còn lại nằm ở cuối `plan.md`. Workflow CI chưa chạy trên GitHub.
     - **Mười bốn bài và các trang dự án đã viết xong ngày 2026-12-29** trong `content/docs/nodejs/middle`, chủ dự án đã duyệt đưa lên production.
       - Lời giải bài tập nằm ở `projects/node-middle-exercises` (47 test, Testcontainers). Bảng bài học và file nằm trong README của nó. Đã thử phá 14 chỗ trong lời giải: mỗi chỗ đều có test đỏ.
       - Số đo trong bài 7 lấy từ `sql/explain.sql`, bài 14 lấy từ `event-loop/blocking.ts` và `load/` của dự án. Sửa các file đó thì đo lại rồi sửa bài.
       - Test kế hoạch truy vấn cần dữ liệu giống thật: với ba món, PostgreSQL chọn một index khác và đọc thừa hai vạn dòng.
       - Gọi `reset()` của `monitorEventLoopDelay` ngay trước việc cần đo thì mẫu đầu tiên bị bỏ, và việc chặn event loop không hiện ra.
     - **Các điểm đề xuất trong đặc tả, chủ dự án đã duyệt hết ngày 2026-12-29:**
       - Bước giá do người bán đặt, từ 1.000 đồng đến bằng giá khởi điểm. Giá khởi điểm là bội số của 10.000 đồng để tiền cọc 10% luôn chẵn nghìn.
       - Gia hạn thành đúng 2 phút sau lượt trả giá, tổng cộng không quá 30 phút. Không giới hạn theo số lần, vì một lượt lúc còn 1 phút 59 giây chỉ dời được 1 giây mà vẫn mất một lần.
       - Không có giá sàn. Hoàn tiền lỗi thì thử lại 5 lần, sau đó quản trị viên cho chạy lại.
       - Cọc của người kế tiếp được giữ tới khi người thắng trả tiền, tối đa 24 giờ. Những người thua khác được hoàn ngay.
       - Người bán chỉ hủy được trước giờ mở. Đợi thêm 5 phút cho thông báo thanh toán tới trễ.
       - Người khác chỉ thấy số thứ tự của người trả giá. Theo dõi trực tiếp phải đăng nhập, xem bằng REST thì không cần.
       - Tin báo nằm trong ứng dụng, không gửi email. Tiền của người bán chỉ được ghi nhận, không chuyển.
   - **Level Senior.** Chủ dự án đã chốt ngày 2026-12-31, làm trên branch `feat/node-senior`, viết và dịch xong cả level rồi mới duyệt. Cùng ngày, chủ dự án giao việc duyệt và merge cho phiên "Điều phối 3 phiên làm việc":
     - **Bài học**: 6 bài: bộ nhớ và leak; CPU profile; worker threads; streams và backpressure; bảo mật runtime và package npm; module NestJS dùng chung. Kiến trúc và vận hành liên kết sang Senior của Spring Boot.
     - **Dự án "The release on Friday"**: xử lý sự cố trên bản 1.4 của `node-middle-auction-api`, có ba lỗi thật (giữ lại mọi lượt xem, chặn event loop, nạp hết lượt trả giá vào bộ nhớ). Người học tái hiện, đo, sửa, đo lại và viết postmortem.
     - Ví dụ và lời giải bài học nằm ở `projects/node-senior-exercises` (45 test, không cần Docker). Đã thử phá năm chỗ trong lời giải: mỗi chỗ đều có test đỏ.
     - Dự án nằm ở `projects/node-senior-auction-incident`: `release/release-1.4.patch` áp lên `node-middle-auction-api`, `solution/fix.patch` áp tiếp lên trên. **Sửa `node-middle-auction-api` thì phải thử lại hai patch này** (`git apply --check --ignore-whitespace`).
     - **Kiểm chứng ngày 2026-12-31**, trên Windows với Node.js 26.13:
       - Ba lỗi tái hiện được trên ứng dụng thật với heap 256 MB: `views` và `export` làm ứng dụng hết bộ nhớ, `leaderboard` làm người khác đợi 619 ms. Sau khi sửa: hai cảnh kia chạy hết, người khác đợi lâu nhất 14 ms.
       - Bản 1.4 trượt ba trên bốn test nghiệm thu. Bản sửa đạt đủ 94 test của ứng dụng, lint, kiểm tra kiểu và build.
       - Hai người đọc mới vào vai người học và một lượt review kỹ thuật. Mọi điểm tìm thấy đã sửa.
       - Đọc thử độc lập lần nữa trên bản Việt: 10 điểm chưa rõ, đã sửa. Số đo bộ nhớ trước và sau bằng `--trace-gc`: bản 1.4 tăng tới 250 MB ở `views` và `export`, bản sửa dưới 75 MB.
       - Piscina 5.4 không tính task có `signal` vào `maxQueue`. Class `Statements` tự kiểm tra `queueSize` vì lý do này.
       - Test `AC-10` trong `closing-time.test.ts` của `node-middle-auction-api` thỉnh thoảng trượt, cả trên bản 1.3 gốc: không lượt trả giá nào kịp trong 20 ms cuối. Quy tắc nó bảo vệ vẫn đúng trong mọi lần chạy. Chưa sửa.
       - Các bước Chrome DevTools đã được làm thử theo bài trong Chrome 159 (2026-12-31): snapshot của `views` và `export`, Comparison ở bài 1, file `.cpuprofile` ở bài 2, profile của `leaderboard`. Các chỗ bài viết khác với DevTools đã được sửa.
     - Các điều đã đo và phải theo:
       - `setExtras` của NestJS chỉ bỏ khỏi options những khóa có tên trong tham số đầu. Thiếu tên thì `strictObject` từ chối và ứng dụng không khởi động.
       - Bản tải CSV chỉ giữ mọi lượt trả giá trong chốc lát, đo heap sau đó sẽ không thấy, nên test đo `process.resourceUsage().maxRSS`. Test này phải chạy đầu tiên vì `maxRSS` không bao giờ giảm.
       - `v8.queryObjects` của Node.js 26 còn in `ExperimentalWarning`. Chỉ dùng trong test.
       - Với Zod, `max` không có `abort: true` thì regex phía sau vẫn chạy: 1.969 ms so với 0,13 ms.
       - npm 11.20 vẫn chạy install script của package phụ thuộc và chỉ cảnh báo, dù trang `npm-install-scripts` ghi là chặn. Muốn chặn phải đặt `strict-allow-scripts=true` (đã chạy thử).
       - docs.nestjs.com trả về 200 cho cả địa chỉ không tồn tại, nên `lessons:check --links` không thấy link NestJS hỏng nếu link không có `#`.
       - Icon `Waves` của Lucide đã đổi tên thành `WavesHorizontal`. Tên cũ làm menu mất icon mà build không báo gì.

Deploy: chủ dự án đã chọn chuyển cả site từ GitHub Pages sang Vercel để chạy Ask AI.

- Vercel phải build từ repo Git, vì `scripts/archive.mjs` cần lịch sử Git. `vercel deploy` từ máy không gửi thư mục `.git`.
- Biến môi trường: `OPENROUTER_API_KEY` là bắt buộc cho Ask AI, `OPENROUTER_MODEL` để đổi model (mặc định `anthropic/claude-haiku-5.5`). Ở máy phát triển thì đặt trong `.env.local`. Thiếu key thì chat báo chưa cấu hình, phần còn lại của site vẫn chạy.
- Cần một rule giới hạn theo IP cho `POST /api/chat` trong Vercel Firewall, vì ai vào site cũng dùng được chat. Rule nằm trên Vercel, không nằm trong code.
- `.github/workflows/site.yml` chỉ chạy lint, types và build, không deploy.
- Dự án Vercel `enterswe` (team `lechinhtrucs-projects`) đã nối với repo GitHub: push lên `main` ra production ở https://www.enterswe.dev, branch khác ra preview.
- Web Analytics và Speed Insights (`@vercel/analytics`, `@vercel/speed-insights`) gắn ở `src/app/layout.tsx`. Phải bật cả hai trong dashboard của dự án Vercel thì mới có số liệu. Không ghi số liệu khi chạy `next dev`.
- Production mở công khai theo ý chủ dự án, xem không cần đăng nhập (đã kiểm tra ngày 2026-12-28).
- Remote dùng host SSH riêng nên `vercel git connect` báo lỗi trong thư mục này. Chạy nó từ thư mục khác, kèm `--project` và URL HTTPS.
- Rule "Limit Ask AI per IP" (10 request mỗi phút cho `POST /api/chat`) đã áp dụng. Xem bằng `vercel firewall rules list --expand`.
- `OPENROUTER_API_KEY` mới đặt cho Production. Preview chưa có key nên chat ở đó báo chưa cấu hình.
- Site cũ trên GitHub Pages đã trả về 404.

Máy không có Docker thì chạy test bằng:

- Junior: `SPRING_PROFILES_ACTIVE=local-db TEST_DB_URL=jdbc:postgresql://... mvn verify`. Database của `junior-clinic-api` cần quyền tạo extension `btree_gist`.
- Middle: `SPRING_PROFILES_ACTIVE=no-docker TEST_DB_URL=jdbc:postgresql://... mvn verify`. Database cần quyền tạo extension `unaccent`.

- Senior: như Middle, nhưng `senior-delivery-platform` dùng `TEST_DB_HOST=localhost:5432` và bảy database nêu trong README của nó. Test xóa sạch ba database `system_*`.

Tên miền của các bài thực hành là quán cà phê, còn dự án là thư viện (Fresher), phòng khám (Junior), bán vé (Middle) và giao hàng (Senior), để người học không chép lời giải sang dự án.

Những điều đã kiểm chứng bằng thử nghiệm khi làm Middle, trái với suy đoán thông thường:

- `@Cacheable(sync = true)` không có tác dụng với Redis cache writer mặc định. Phải dùng cache writer có khóa.
- Với Lettuce, Redis cache writer ghi bất đồng bộ: vừa ghi xong đọc lại có thể thấy bản cũ (306 trên 2.000 lần). Lệnh xóa còn phải đợi khóa của cache, nên trễ hẳn khi có người đang tải một mục khác. `middle-exercises` và `middle-ticket-api` đều dùng `immediateWrites()`. Test `anEditEndsAfterItsEntryIsGone` trong `EventIT` giữ khóa trong lúc sửa, nên bỏ `immediateWrites()` là test đỏ ngay.
- `management.tracing.export.enabled=false` tắt luôn việc truyền trace. Chỉ tắt `management.tracing.export.otlp.enabled`.
- `Clock` phải cắt tới micro giây, nếu không thì câu trả lời đầu và câu trả lời khi gửi lại khác nhau.
- Gatling cần `shareConnections()` trên Windows, nếu không thì hết cổng mạng ở khoảng 1.000 request mỗi giây.

Khi làm Senior:

- Đổi một migration đã có thì Flyway từ chối database test cũ vì sai checksum. Tạo lại các database `*_test` trước khi chạy.
- `application.yml` chỉ chạy `db/migration`. `db/contract` cần `FLYWAY_LOCATIONS`, và biến đó phải giữ lại về sau. Bỏ biến ra ngay sau V10 vẫn khởi động được, vì Flyway coi V9 và V10 là migration "tương lai".
- Gửi cả lô vào Kafka rồi mới đợi thì message sau có thể tới dù message trước cùng khóa đã hết hạn, kể cả khi producer là idempotent. `OutboxRelay` gửi theo vòng, mỗi khóa một message.
- `-DskipTests` không bỏ qua integration test ở bản Failsafe đang dùng. Cần thêm `-DskipITs`.
- Không build lẻ được một module của `senior-delivery-platform`. Luôn thêm `-am`.
- Không dùng `mvn -T` với `senior-delivery-platform`: các module cùng dùng thư mục `pacts`, contract test có thể hỏng ngẫu nhiên.
- Test của `tracking-service` mở server gRPC ở cổng 9090. Cổng bận thì đặt `SPRING_GRPC_SERVER_PORT` cho riêng module đó: đặt cho cả dự án sẽ làm `FaultsIT` hỏng, vì các service con cũng nhận biến này.
- Gateway: bộ lọc `Retry` có `cacheBody` vẫn gửi request rỗng nếu thiếu `AdaptCachedBody` đứng sau nó.
- `DROP TABLE` và bỏ khóa ngoại khóa cả bảng ở đầu kia của khóa ngoại, nên có thể deadlock với request đang chạy. Chỉ thấy khi test có tải.
- Pact gửi thống kê sử dụng ra ngoài theo mặc định. Đã tắt bằng `pact_do_not_track`.
- Kafka vắng mặt lúc khởi động thì `order-service` và `ticket-api` vẫn lên, nhưng mất khoảng 46 giây vì `KafkaAdmin` đợi hết hạn. Startup probe cho 120 giây nên pod không bị khởi động lại.
- Chạy lại contract test có thể ghi lại các file trong `pacts` chỉ khác ký tự xuống dòng. Nếu `git diff` không có nội dung thì bỏ thay đổi đó.

Khi thêm Aceternity UI:

- Component gốc của họ không tôn trọng `prefers-reduced-motion`. Thêm `motion-reduce:` hoặc `motion-safe:` khi chép về.
- `CardSpotlight` gốc kéo theo `three` và `@react-three/fiber`. Bản ở đây vẽ chấm bằng CSS.
- Biến `--animate-*` có chứa biến của từng phần tử phải nằm trong `@theme inline`. Đặt trong `@theme` thì nó được tính ở gốc trang và animation không chạy.
- `LayoutTextFlip` cần `domMax` của `motion` vì ô co giãn theo từng chữ bằng `layout`. Chủ dự án đã thử khóa bề ngang rồi chọn để ô co giãn. Nó chỉ để trang trí: tiêu đề có bản chữ đầy đủ trong `sr-only`.
- Tia tiến độ (`Timeline`, `TracingBeam`) dùng `useReadingProgress` thay cho `useScroll` có `target`: với mốc 60% cố định, phần nằm gần cuối trang không bao giờ chạy hết.
- `TrackGrid` xếp kín hàng với đúng năm lĩnh vực. Thêm mảng thì không cần sửa, thêm lĩnh vực thì xem lại số cột.

Khi làm mục tin tức:

- TradingView cho dùng widget miễn phí khi giữ nguyên nhãn của họ (https://www.tradingview.com/widget/). Giá cổ phiếu Mỹ trong widget luôn trễ, gói trả phí cũng không đổi. Dùng `tv-ticker-tape` (chạy ngang) theo ý chủ dự án; `tv-tickers` là bản đứng yên. Bản chạy ngang tự dừng khi rê chuột, thuộc tính `disable-scroll` dừng hẳn và là thứ nút Dừng dùng.
- Script của widget nằm ở `widgets.tradingview-widget.com/w/<ngôn ngữ>/`. Mã tiếng Việt là `vi_VN`, `vi` trả về 403. Không đặt `theme` thì widget theo `color-scheme` của trang.
- Reuters, AP, FT, WSJ, Wired, The Verge và Ars Technica chặn công cụ tìm kiếm của Claude, và một tên miền bị chặn làm hỏng cả lần tìm. Vì vậy chúng không có trong danh sách nguồn.
- Giá Gemini nay ở `aistudio.google.com/docs/pricing`, địa chỉ cũ ở `ai.google.dev` chuyển hướng sang đó.

## 6. Lưu ý đã biết

- Diagram `dir LR` nhiều node bị thu nhỏ. Nên dùng `dir TB` khi có trên 5 node nối tiếp.
- dagre có thể kéo đường nối đi sau một node khác. Xem ảnh sau khi thêm diagram nhiều quan hệ, và đổi hướng hoặc bớt node nếu bị.
- Icon trong frontmatter phải là tên chính của lucide. Tên cũ như `History`, `ShieldAlert` không báo lỗi mà chỉ mất icon.
- `fumadocs-cli add blog` sinh thêm `cli.json`, `src/components/toc` và `ui/collapsible.tsx`. Không dùng tới, vì `fumadocs-ui` đã có sẵn mục lục.
- Trang blog đặt `dynamicParams = false`. Bỏ dòng đó thì bản nháp có thể được dựng khi có người mở thẳng đường dẫn.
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
- Số liệu theme đo từ Better Auth: nền `#000`, h1 28px/600, h2 24px/600, chữ phụ `rgb(153,153,153)`, sidebar 300px, thanh trên 44px (nay đổi thành 64px, bố cục tham khảo trang mẫu Coding Agent của Aceternity UI), góc vuông. Không dùng logo, tên hay nội dung của họ.
- Spring Boot 4 đổi tên một số phần so với 3.x: `spring-boot-starter-webmvc`, `spring-boot-starter-flyway`, `@MockitoBean`, và `WebMvcTest` ở `org.springframework.boot.webmvc.test.autoconfigure`.
- Region đánh dấu bằng `// #region ten` và `// #endregion ten`. Đặt test có tên trong bảng nghiệm thu thì đổi tên test phải sửa cả bảng.
- Với test về chạy song song, bỏ khóa rồi chạy lại một lần để chắc test có đỏ. Test nhắc lịch từng đạt cả khi không có khóa.
