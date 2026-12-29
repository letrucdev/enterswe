# Skill add-migration

The sample skill of the Agent Skills track, written for the `fresher-library-api` project. It helps an agent write Flyway migrations that are safe for a running database.

| File | Content |
|---|---|
| `add-migration/SKILL.md` | The main instructions |
| `add-migration/references/large-tables.md` | Read only when adding an index or a constraint to a large table |
| `add-migration/scripts/CheckMigrations.java` | Checks the names, versions and history of the migrations |
| `add-migration/evals` | Three tasks that measure the result, eight queries that measure when the skill is called |

The row counts of the tables in `SKILL.md` are an assumption of the lesson: a large chain of libraries uses this API.

Install it into a project, for Claude Code and Codex:

```bash
npx skills add path-to/agent-skills-migration -a claude-code -a codex --copy
```

Or copy the `add-migration` folder into `.claude/skills/` (Claude Code) or `.agents/skills/` (Codex).
