---
name: write-lesson
description: Write or revise a lesson of this site so that a beginner can follow it - each concept gets a short explanation, a small example with its result and a link to the official docs, before any code of a sample project. Lessons are written in English, then translated to Vietnamese. Use for every new or changed page in content/docs that teaches something, in every track and at every level, and for the beginner reading that follows.
---

# Write a lesson

Read `HANDOFF.md` sections 2, 7 and 8 first. Two lessons show the result: `content/docs/spring-boot/fresher/dependency-injection.mdx`
and `content/docs/nodejs/fresher/typeorm.mdx`. English is the source of every page. When it passes the check below,
including the reading as a beginner, translate it with the `translate-content` skill.

## The reader

- Fresher: learned programming once and forgot parts of it. Knows no framework.
- Later levels: finished the levels before, and nothing else.
- A lesson uses only what an earlier lesson taught, or explains it in one sentence and links to it. When the order of
  the lessons breaks this rule, report it; do not move lessons.

## The page

One opening sentence says what the reader can do or answer afterwards. Then, in this order:

1. `## Theory`: one `### ` heading for each concept, from the simplest to the hardest. Each concept has:
   - the problem it solves, in everyday words, then the term;
   - the smallest example that shows it, and what it prints or returns in a ```` ```text title="Output" ```` block or
     a sentence;
   - an explanation of every new symbol, annotation, method and option in that example;
   - the reason for the example: why it is written this way, and what goes wrong when the command, option or line is left
     out. Show that result, or say it in one sentence, for every part that is not only decoration;
   - a last line `Read more: [Product: Section title](url)`, to the exact section of the official docs.
2. `## How it works`: a `<Uml>` diagram of what happens when the small example runs, with the same names.
3. `## Code explained`: code of the level's exercises or project. Say first what it is for and what is new compared to
   the small example. Explain long code in reading order.
4. `## Practice`: Fresher, Junior and language tracks start with `<Exercise title="Warm-up: ...">`, 5 to 10 minutes
   on the small example. The main exercise follows, with its requirements unchanged.

After the practice, the site adds the section "Review" by itself, from the quiz of the lesson. See "The quiz".

Beginners stopped at these gaps in the first drafts of the two model lessons, so look for them:

- An object or class that the examples use but the page never shows, such as the connection or the class being injected.
- A solution, or project code, with a method that the theory did not teach. Teach it with a small example first.
- A result printed without a word on why it matters, or data in a result that the page did not introduce.
- An exercise without how to open the project, where to write the code, and the command that checks it. When the download
  already has the solution, say what to delete first, before the reader opens the file.
- A requirement that only the test or the solution knows: trimming, an unmodifiable list, the text of an error message, a
  parameter that is a function. Compare the text of the exercise with every assertion of its test.
- A warm-up that edits an example whose test then fails, without a word about it.
- A new file whose name, folder, `package` line or import the reader has to guess, because the included region hides them.

Keep the page within 1,440 visible words, about 1,200 in Vietnamese. Depth that a first reading can skip goes into `<Advanced title="...">`. Never
drop a correct fact or warning of the old lesson without a reason: shorten it, or move it into `<Advanced>`.

## The quiz

Every lesson has five questions in `content/quizzes/<path of the lesson>.yaml`. The model is
`content/quizzes/spring-boot/fresher/dependency-injection.yaml`; `src/lib/quiz.ts` checks the shape during the build.

- Ask only what the page teaches outside `<Advanced>`, one important concept for each question. Prefer a small situation
  ("what happens when", "how many statements") to the definition of a word.
- Three to five options. One is correct, or several: the page then says "Choose all correct answers" by itself.
- A wrong option is a mistake that a beginner really makes. Never a joke, a trick of words, or "all of the above".
- `reason` says why this option is wrong. It does not name the correct one, because the reader tries again.
- `explanation` appears after the correct answer: why it is correct, in one to three sentences.
- Spread the correct options over the positions, and do not make them longer than the others.
- Text is plain, with code between backticks. Each value stays on one line, so that `pnpm quizzes:check` finds it.
- Never write a question or an answer in the MDX: a page is also in the search, in `llms.txt` and in the copied Markdown.

## Language

- Simple English for people who often learn it as a second language: short sentences, one idea in each, common words, no
  idioms, no informal phrasal verbs. Speak to the reader as "you". Check what every "it", "this" and "which" points to.
- Use the words of `i18n/glossary/en.md`, and its fixed titles and headings.
- The first use of a technical term gets one sentence that says what it means. URLs and file names do not change.
- No riddles: never leave a question, a surprising result or a "why" without its answer next to it. Questions belong in
  exercises, where a solution answers them.
- No unexplained jump ("obviously", "of course"), no emoji, no em dash as punctuation.

## Code

- One to three lines that show syntax may be written in the page. Anything that runs is a file in `projects/`, included
  with `<include cwd lang="java">projects/...</include>`, at most 15 lines. Its label with the path is made by itself.
- Small examples go to the exercise project of the level, in the café setting, next to the code of that lesson. They
  compile, have a test and pass the project's linter. Do not change the behaviour of existing sample code.
- Strings, comments and test names in `projects/` are English, with the words of `i18n/glossary/en.md`. The lesson quotes them as
  they are.
- Run every example and copy its real output. Vitest hides console output from an agent: add
  `--reporter=default --silent=false`. Do the exercises as written, step by step, in a scratch copy: a step must
  not leave the reader with a project that does not compile unless the text says so.

## Official docs

Open the page before you link to it, for the version in the project. The linked section must explain the same thing as the
text right above it: a section on N+1 cites eager loading, not the page on logging because the text mentions logs. When the
text makes two points from two sections, cite both and say which is for what. Summarize it in your own words, enough to continue
without leaving the site. Never write a link, an error message or a default value from memory.

## Check

1. `pnpm lessons:check --links <files>` proves that a link opens, not that it fits. Open every cited section again and compare
   it with the text above it. Then run the tests of the changed exercise project.
2. `pnpm build` ends with `pnpm quizzes:check`: no file that the browser can load contains a reason or an explanation.
3. **Read as a beginner.** After the lessons of a level are done, a fresh subagent that did not write them reads the level
   in menu order. It knows only what "The reader" says and may not use other knowledge to fill a gap. For each lesson it:
   - lists every sentence, symbol or step it could not follow, with the quote and what was missing;
   - lists every riddle, and every term used before it is explained;
   - answers in its own words the questions the lesson opens with, and does the warm-up from the page alone;
   - answers the quiz from the page alone, then reports every question that the page does not answer, that has two
     readings, or whose reason gives the answer away.
   Fix every finding, then let a new reader check the changed lessons. The level is done when a reader reports nothing
   that stops them.
