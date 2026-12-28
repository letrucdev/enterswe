# Skill add-migration

Skill mẫu của mảng Agent Skills, viết cho dự án `fresher-library-api`. Nó giúp agent viết migration Flyway an toàn cho database đang chạy.

| File | Nội dung |
|---|---|
| `add-migration/SKILL.md` | Chỉ dẫn chính |
| `add-migration/references/large-tables.md` | Chỉ đọc khi thêm index hoặc ràng buộc vào bảng lớn |
| `add-migration/scripts/CheckMigrations.java` | Kiểm tra tên, phiên bản và lịch sử của migration |
| `add-migration/evals` | Ba việc để đo kết quả, tám câu để đo lúc nào skill được gọi |

Số dòng của các bảng trong `SKILL.md` là giả định của bài học: một chuỗi thư viện lớn dùng API này.

Cài vào dự án, cho Claude Code và Codex:

```bash
npx skills add duong-dan-toi/agent-skills-migration -a claude-code -a codex --copy
```

Hoặc chép thư mục `add-migration` vào `.claude/skills/` (Claude Code) hay `.agents/skills/` (Codex).
