# CI/CD exercises

Examples and exercises of the CI/CD track, all for the small app of a cafe. You need Git, Bash and Node.js 24 or later, and Docker from the lesson on deployment. On Windows, use Git Bash.

```bash
npm ci                        # once: installs what check.sh needs
bash start.sh cafe            # makes work/cafe, the repository that you push to your own GitHub or GitLab project
bash start.sh <exercise>      # adds a branch with the files of an exercise to work/cafe
bash check.sh <exercise>      # checks your files on the branch where you are
bash test.sh                  # tests this project (needs Docker)
```

Without a name, `start.sh` and `check.sh` list the exercises. `start.sh` never deletes `work/cafe`.

| Folder | Content |
|---|---|
| `app` | The app of the cafe: prices, a small web server, tests and a linter |
| `examples` | The workflow and pipeline files that the lessons explain, one folder for each lesson |
| `scenarios` | The exercises: `files` is added to the branch, `task.txt` is the task, `check.mjs` checks it, `solution` is one solution |
| `lib` | Functions shared by the scripts |

`check.sh` reads your files. It cannot see whether the run on GitHub or GitLab is green: the page of the run shows that.
