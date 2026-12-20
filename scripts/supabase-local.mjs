import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const start = spawnSync('supabase start', { shell: true, stdio: 'inherit' });
if (start.status !== 0) process.exit(start.status ?? 1);

const status = spawnSync('supabase status --output json', { shell: true, encoding: 'utf8' });
if (status.status !== 0) {
  console.error('Could not read local Supabase connection details.');
  process.exit(status.status ?? 1);
}

const settings = JSON.parse(status.stdout);
const apiUrl = settings.API_URL;
const publishable = settings.PUBLISHABLE_KEY || settings.ANON_KEY;
const secret = settings.SECRET_KEY || settings.SERVICE_ROLE_KEY;

if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+\/?$/.test(apiUrl) || !publishable || !secret) {
  console.error('Supabase did not return a loopback API URL and both local keys.');
  process.exit(1);
}

const destination = '.env.development.local';
const values = {
  SUPABASE_URL: apiUrl,
  SUPABASE_PUBLISHABLE_KEY: publishable,
  SUPABASE_SECRET_KEY: secret,
  APP_URL: 'http://localhost:3000',
};
const lines = existsSync(destination)
  ? readFileSync(destination, 'utf8').split(/\r?\n/).filter((line) => !/^\s*(?:export\s+)?(?:SUPABASE_URL|SUPABASE_PUBLISHABLE_KEY|SUPABASE_SECRET_KEY|APP_URL)\s*=/.test(line))
  : [];
while (lines.at(-1) === '') lines.pop();
lines.push(...Object.entries(values).map(([key, value]) => `${key}=${value}`));
writeFileSync(destination, `${lines.join('\n')}\n`, { mode: 0o600 });
console.log('Next.js development is configured for local Supabase. Start it with npm run dev.');
