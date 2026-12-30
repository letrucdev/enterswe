---
name: translate-content
description: Translate or update content of this site (lessons, menus, blog posts, news, interface texts) from English to Vietnamese, and review such a translation. Use for every file in content/translations and src/messages, and when `pnpm translations status` lists stale files.
---

# Translate content

The site has two languages. Lessons, menus, blog posts, news and interface texts are written in English, then translated to
Vietnamese. Read `i18n/glossary/en.md` first, from right to left, and add a row before you translate a term it does not have.

## Files

- `content/translations/vi/<docs|blog|news|quizzes>/...` has the same path and name as the source file in `content`.
- Interface texts are in `src/messages/<language>.ts`. The types fail when one is missing.
- A quiz is translated option by option, in the same order. Leave out `correct: true`: only the source names the correct
  options, and the build fails when a `reason` is on another option than in the source.
- A file that is not there is hidden in that language, so never copy an untranslated file.

## What stays the same

- Every rule, number, condition, warning, step and link. Nothing is added, summarized or left out.
- Order and number of headings, components, code blocks, tables and `<include>` tags. The contents of an `<include>`.
- Code, commands, output, file names, URLs, component names, the names in a `<Uml>` before the quotes, `icon`, `href`,
  and every internal link: write `/docs/java/classes`, the site adds the language.
- An anchor after `#` in an internal link is the heading of the translated page, so it changes with that heading.

The pages of a project (specification, plan, tasks, acceptance) also exist in `projects/<project>/specs`, in English only.
Translate the page, and report it when the two differ.

## What changes

- All prose, `title`, `seoTitle`, `description`, the labels in `meta.json`, titles and captions of components, texts and
  labels inside a `<Uml>`, titles such as `title="Output"`, and comments in pasted code.
- Technical terms stay in English, titles and headings too: authorization, background job, eventual consistency. The first
  use gets the sentence that explains it, in Vietnamese, not a translated name.
- An English output, message or name in the sample code is quoted as it is, with its meaning in Vietnamese once when a
  beginner may not understand it: "`Buy milk` (mua sữa)".
- A lesson has at most 1,200 visible words in Vietnamese. Never leave something out to fit: shorten the sentences.
- Numbers and dates are written the Vietnamese way in prose, never inside code or output: `50.000 đồng`, `0,75 USD`,
  `ngày 17/12`.

## Style

- Write what a good teacher in Vietnam would write, not a word for word copy. Join or split sentences when that reads
  better: short sentences, common words, one idea in each, no emoji, no em dash.
- English repeats "you", "it" and the passive far more often than Vietnamese does. Leave them out or turn the sentence
  around where a Vietnamese writer would.
- Do not use a term before the lesson explains it, also when the source gets by without it.
- A news sentence that can be read in two ways: open its source. If that fails, write what is true in both readings.
- Speak to the reader as "bạn".
- `title` stays short enough for the menu, `description` has 90 to 160 characters and the words people search for.

## Fixed texts of a lesson

| Vietnamese (translation) | English (source) |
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
