# Fumadocs

This site is built with [Fumadocs](https://fumadocs.dev) on Next.js. The APIs and conventions of Fumadocs may differ from your training data, so check its docs for the task at hand:

- Writing pages: https://fumadocs.dev/docs/next/markdown.md
- Organizing pages and folders: https://fumadocs.dev/docs/next/page-conventions.md
- Customizing the UI: https://fumadocs.dev/docs/next/guides/customize-ui.md
- Changing the theme and colors: https://fumadocs.dev/docs/ui/theme.md
- Upgrading Fumadocs: https://fumadocs.dev/docs/next/upgrade.md
- Other tasks: https://fumadocs.dev/llms.txt lists every docs page.

# This project

- Read `HANDOFF.md` first: requirements, settled decisions, what is verified, next steps and the diagram syntax.
- Every feature, fix or refactor follows the `research-first-workflow` skill. Decisions listed in `HANDOFF.md` are already confirmed.
- The site has two languages, English and Vietnamese. Everything is written in English first (lessons, menus, blog, news, interface texts), then translated to Vietnamese, where technical terms stay in English. No emoji.
- Translations are in `content/translations/vi`, made and reviewed with the `translate-content` skill. After a source changes, `pnpm translations status` lists the stale ones.
- No text for readers in a component: it goes to `src/messages`, in every language.
- Every lesson, in every track and at every level, is written and checked with the `write-lesson` skill, including its reading as a beginner.
- Everything in `projects/` is English (strings, tests, READMEs, specifications), because all languages of the site share it. Use the words of `i18n/glossary/en.md`.
- A specification that is the content of a page is written in the page, in the language of the page, and in English in the project. Change both.
- Code shown in lessons is included from `projects/`. Only one to three lines that show syntax may be pasted.
- A link to another site opens in a new tab, a link inside this site does not. Markdown links do this by themselves; in components use `Link` from `fumadocs-core/link`.
- Each track is a root folder in `content/docs`. `src/lib/tracks.ts` is the only list of tracks.
- Before finishing: `pnpm lint`, `pnpm lessons:check --links <changed lessons>`, `pnpm types:check`, `pnpm build`, and `mvn verify` in each changed project.
