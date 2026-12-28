// The sitemap takes the date of a page from its last commit. Vercel and GitHub Actions clone only the
// newest commits, which would give every older page the date of the oldest commit in the clone.
import { execFileSync } from 'node:child_process';

const REPOSITORY_URL = 'https://github.com/letrucdev/enterswe.git';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();

if (git('rev-parse', '--is-shallow-repository') === 'true') {
  git('fetch', '--unshallow', '--no-tags', REPOSITORY_URL, git('rev-parse', 'HEAD'));
}
