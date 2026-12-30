# Git exercises

Examples and exercises of the Git track, all set in a cafe. You need Git 2.38 or later and Bash. On Windows, use Git Bash.

```bash
bash run.sh conflicts/price       # runs an example and prints each command with its output
bash start.sh menu-conflict       # builds the repository of an exercise in work/menu-conflict
bash check.sh menu-conflict       # checks your work
bash test.sh                      # tests this project: every example and every exercise
```

Without a name, `run.sh` and `start.sh` list what there is. `start.sh` deletes the old `work/<name>` first, so you can start over at any time.

| Folder | Content |
|---|---|
| `examples` | The commands that the lessons explain, one folder per lesson |
| `expected` | The output of every example |
| `scenarios` | The exercises: `setup.sh` builds the repository, `task.txt` is the task, `check.sh` checks it, `solution.sh` is one solution |
| `lib` | Functions and Git settings shared by the scripts |

The scripts use their own name, date and Git settings, so the commit ids are the same on every machine. They never change your own Git settings, and never contact GitHub or GitLab. A folder such as `work/<name>/server.git` plays the role of the server.

The output in `expected` comes from Git 2.56 on Windows. Another version of Git may word some messages differently, so `test.sh` can report an example as FAILED there. The exercises pass on Git 2.43 on Ubuntu too.
