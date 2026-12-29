---
name: translate-content
description: Translate or update content of this site (lessons, menus, blog posts, news, interface texts) between Vietnamese and English, and review such a translation. Use for every file in content/translations and src/messages, and when `pnpm translations status` lists stale files.
---

# Translate content

The site has two languages. Lessons, menus and blog posts are written in Vietnamese and translated to English. News is
written in English and translated to Vietnamese. Read `i18n/glossary/en.md` first, in both directions, and add a row before you translate a term it does not have.

## Files

- `content/translations/en/<docs|blog>/...` and `content/translations/vi/news/...` have the same path and name as the
  source file.
- Interface texts are in `src/messages/<language>.ts`. The types fail when one is missing.
- A file that is not there is hidden in that language, so never copy an untranslated file.

## What stays the same

- Every rule, number, condition, warning, step and link. Nothing is added, summarized or left out.
- Order and number of headings, components, code blocks, tables and `<include>` tags. The contents of an `<include>`.
- Code, commands, output, file names, URLs, component names, the names in a `<Uml>` before the quotes, `icon`, `href`,
  and every internal link: write `/docs/java/classes`, the site adds the language.
- An anchor after `#` in an internal link is the heading of the translated page, so it changes with that heading.

The pages of a project (specification, plan, tasks, acceptance) already exist in English in `projects/<project>/specs`. Reuse
those sentences, but follow the page when the two differ, and report the difference.

## What changes

- All prose, `title`, `seoTitle`, `description`, the labels in `meta.json`, titles and captions of components, texts and
  labels inside a `<Uml>`, titles such as `title="Kết quả"`, and comments in pasted code.
- A Vietnamese gloss of an English word is dropped where it says nothing new: "`Buy milk` (mua sữa)" is `Buy milk`, and
  "resource (tài nguyên, thứ mà API quản lý)" is "resource, the thing that the API manages". A gloss that explains stays.
- Advice for Vietnamese readers only becomes true for every reader. Prices stay in VND: write `50,000 VND` in prose.
- A translated lesson may be an eighth longer than the 1,200 words of its source. Never leave something out to fit.
- A number is written the way the language writes it in prose, never inside code or output.

## Style

- Write what a good teacher would write in that language, not a word for word copy. Join or split sentences when that reads
  better. Readers often learn in a second language: short sentences, common words, no idioms, no emoji, no em dash.
- Full sentences in prose, not "The fix: ..." or a sentence without a verb. No informal phrasal verbs such as "pay off",
  "slip in", "get by". Check what every "it", "which" and "yourself" points to.
- Do not use a term before the lesson explains it, also when the source gets by without it.
- A heading that is a full question ends with "?". A short label does not. Lists of topics use plurals.
- A news sentence that can be read in two ways: open its source. If that fails, write what is true in both readings.
- Speak to the reader as "you". Technical terms are the ones developers use in that language.
- `title` stays short enough for the menu, `description` has 90 to 160 characters and the words people search for.

## Fixed texts of a lesson

| Vietnamese | English |
|---|---|
| `## Lý thuyết` | `## Theory` |
| `## Cơ chế hoạt động` | `## How it works` |
| `## Giải thích code` | `## Code explained` |
| `## Thực hành` | `## Practice` |
| `Đọc kỹ hơn:` | `Read more:` |
| `Khởi động: ...` | `Warm-up: ...` |
| `Kết quả` | `Output`, or `Result` when nothing is printed |
| `Gợi ý 1: ...` | `Hint 1: ...` |
| `Bài 4: ...` | `Lesson 4: ...` |
| `Lời giải` | `Solution` |
| `Bài học`, `Dự án` in a menu | `Lessons`, `Project` |

`scripts/check-lessons.mjs` knows the section names.

## Check

1. `pnpm translations check <language> <path>` compares the structure with the source. Fix every problem it reports.
2. `pnpm lessons:check <files>` for lessons.
3. A reviewer that did not translate reads both files side by side, sentence by sentence: is anything wrong, missing or
   added, does it read naturally, does it follow the glossary. It fixes what it finds.
4. `pnpm translations stamp <language> <path>` records the version of the source. Later changes of the source make the
   file stale in `pnpm translations status`.
