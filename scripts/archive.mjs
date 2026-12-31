// Packs the committed sample source, so the site can offer it as a download.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';

const OUTPUT_DIR = 'public/downloads';
const PROJECTS = ['java-exercises', 'javascript-exercises', 'fresher-library-api', 'fresher-exercises', 'junior-clinic-api', 'junior-exercises', 'middle-ticket-api', 'middle-idp', 'middle-exercises', 'senior-delivery-platform', 'senior-exercises', 'ai-agent-loan-renewal', 'agent-skills-migration', 'git-exercises', 'ci-cd-exercises', 'node-fresher-library-api', 'node-fresher-exercises', 'node-junior-clinic-api', 'node-junior-exercises', 'node-middle-auction-api', 'node-middle-exercises', 'node-senior-auction-incident', 'node-senior-exercises'];

mkdirSync(OUTPUT_DIR, { recursive: true });
for (const name of PROJECTS) {
  execFileSync('git', ['archive', '--format=zip', `--prefix=${name}/`, '-o', `${OUTPUT_DIR}/${name}.zip`, `HEAD:projects/${name}`], { stdio: 'inherit' });
}
