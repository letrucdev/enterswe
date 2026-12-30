# Node.js Senior exercises

The examples and the solutions of the six lessons, all set in one cafe. You need Node.js 26. Docker is not needed.

```bash
npm ci
npm test          # all examples and exercises
npm run verify    # lint, type check and all tests
```

| Lesson | Folder |
|---|---|
| 1. Memory and leaks | `src/examples/memory`, `src/table-display` |
| 2. CPU profiling | `src/examples/cpu`, `src/cpu-report`, `src/receipt` |
| 3. Worker threads | `src/examples/workers`, `src/statement` |
| 4. Streams and backpressure | `src/examples/streams`, `src/sales` |
| 5. Runtime and package security | `src/examples/security`, `src/settings` |
| 6. Shared NestJS modules | `src/examples/modules`, `src/slow-request` |

Run an example with `node`, for example `node src/examples/memory/leak.ts`.
