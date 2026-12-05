// Baut die PC-Version: eine einzige Windows-Programmdatei mit der kompletten Website.
// Voraussetzung: Go (https://go.dev) ist installiert.  Aufruf: npm run build:pc
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opts });
const goos = process.env.GOOS ?? 'windows';
const exe = goos === 'windows' ? 'IT-Pruefungskompass.exe' : 'it-pruefungskompass';

console.log('1/3 Website bauen …');
run('npx', ['astro', 'build'], { env: { ...process.env, SITE_URL: 'http://127.0.0.1:47321' } });

console.log('2/3 Inhalte einbetten und Programm bauen …');
rmSync('desktop/dist', { recursive: true, force: true });
cpSync('dist', 'desktop/dist', { recursive: true });
mkdirSync('release', { recursive: true });
const ldflags = `-s -w -X main.version=${pkg.version}${goos === 'windows' ? ' -H=windowsgui' : ''}`;
run('go', ['build', '-trimpath', `-ldflags=${ldflags}`, '-o', join('..', 'release', exe), '.'], {
  cwd: 'desktop',
  env: { ...process.env, GOOS: goos, GOARCH: process.env.GOARCH ?? 'amd64', CGO_ENABLED: '0' },
});

if (goos === 'windows') {
  console.log('3/3 ZIP erstellen …');
  const readme = readFileSync('desktop/LIESMICH.txt', 'utf8').replaceAll('{version}', pkg.version).replace(/\r?\n/g, '\r\n');
  writeFileSync(join('release', 'LIESMICH.txt'), '﻿' + readme, 'utf8');
  const zip = `IT-Pruefungskompass-PC-v${pkg.version}.zip`;
  rmSync(join('release', zip), { force: true });
  try {
    run('zip', ['-q', '-X', zip, exe, 'LIESMICH.txt'], { cwd: 'release' });
  } catch {
    run('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${exe}','LIESMICH.txt' -DestinationPath '${zip}' -Force`], { cwd: 'release' });
  }
  console.log(`Fertig: release/${zip}`);
} else {
  console.log(`Fertig: release/${exe}`);
}
if (!existsSync(join('release', exe))) process.exit(1);
