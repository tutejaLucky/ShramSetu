// Deploys the built panel to Vercel from this computer, without going through GitHub.
// Vercel's free (Hobby) plan refuses Git deploys of a private repo when the commit author is not the Vercel account's
// owner. Deploying the built files from a folder outside the repo avoids that check, so the repo can stay private.
//
//   npx vercel login        (once: log in with the Vercel account)
//   npx vercel link         (once: pick or create the Vercel project; saves .vercel/project.json here)
//   npm run deploy          (every time: build, then deploy to production)
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

if (!existsSync('.vercel/project.json')) {
  console.error('This folder is not linked to a Vercel project yet. Run "npx vercel link" once, then "npm run deploy" again.');
  process.exit(1);
}
const run = (cmd, cwd) => execSync(cmd, { stdio: 'inherit', cwd, shell: true });

run('npm run build');
const out = mkdtempSync(join(tmpdir(), 'shramsetu-panel-'));
try {
  cpSync('dist', out, { recursive: true });
  cpSync('vercel.json', join(out, 'vercel.json'));           // /api rewrite and security headers
  cpSync('.vercel', join(out, '.vercel'), { recursive: true }); // which Vercel project to deploy to
  const preview = process.argv.includes('--preview');
  run(`npx vercel deploy --yes ${preview ? '' : '--prod'}`, out);
} finally {
  rmSync(out, { recursive: true, force: true });
}
