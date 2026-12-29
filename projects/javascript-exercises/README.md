# JavaScript and TypeScript exercises

Examples and solutions of the six lessons, all set in a cafe.

```bash
npm ci
npm test            # all tests
npm run verify      # lint, type check and all tests
```

You need Node.js 26 LTS, at least 24.12. No database or Docker is needed.

| Folder | Content |
|---|---|
| `src/examples` | Small examples of the theory part, one folder per lesson |
| `src/cafe` | Code that is read in the code walkthrough part |
| `src/solutions` | Solutions of the main exercises |
| `test` | Tests of the examples (`test/examples`) and of the exercises (`test/solutions`) |

The examples run directly, for example `node src/examples/05-async/await.js`. The `.ts` files of lesson 6 do too.

To do an exercise: delete the body in the file under `src/solutions`, write it again, then run the test of that lesson, for example `npx vitest run test/solutions/01-types.test.js`. For lesson 6, delete the whole content of `checkout.ts`, because you write the types yourself too.
