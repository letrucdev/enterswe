# The release on Friday

The final project of the Node.js Senior level. This is an incident in `node-middle-auction-api`, not an application of its own: a release with three faults, the messages of the people who noticed them, and a solution.

| File | Content |
|---|---|
| `incident.md` | What people noticed, what is known, and what you have to deliver |
| `release/release-1.4.patch` | Version 1.4 with the three faults, an acceptance test, a script that repeats the incident and its settings |
| `postmortem-template.md` | The empty postmortem, copy it into `docs/postmortem.md` of the application |
| `solution/fix.patch` | A fix that passes the acceptance test. Open it only after you have done the work yourself |
| `solution/postmortem.md` | The postmortem of that solution |

Apply the release to a clean copy of `node-middle-auction-api`:

```bash
git apply --ignore-whitespace path-to/release/release-1.4.patch
npm ci
```

The solution is a second patch on top of the release:

```bash
git apply --ignore-whitespace path-to/solution/fix.patch
npm run verify
```

`npm run verify` needs Docker to be running.
