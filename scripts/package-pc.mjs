// Schnürt die PC-Version: release/AP1-Pruefungskompass/ + ZIP
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const name = 'AP1-Pruefungskompass';
const out = join('release', name);
if (!existsSync('dist-pc/index.html')) throw new Error('Erst "vite build --mode pc" ausführen');

rmSync('release', { recursive: true, force: true });
mkdirSync(join(out, 'tools'), { recursive: true });
cpSync('dist-pc/index.html', join(out, `${name}.html`));
cpSync('pc/AP1-Pruefungskompass.ico', join(out, `${name}.ico`));
for (const f of ['AP1-Pruefungskompass starten.bat', 'Desktop-Verknuepfung erstellen.bat', 'tools/verknuepfung.ps1']) cpSync(join('pc', f), join(out, f));
const readme = readFileSync('pc/LIESMICH.txt', 'utf8').replace('{version}', pkg.version).replace(/\r?\n/g, '\r\n');
writeFileSync(join(out, 'LIESMICH.txt'), '﻿' + readme, 'utf8');

const zip = `${name}-PC-v${pkg.version}.zip`;
try {
  execFileSync('zip', ['-r', '-X', '-q', zip, name], { cwd: 'release' });
} catch {
  execFileSync('powershell', ['-NoProfile', '-Command', `Compress-Archive -Path '${name}' -DestinationPath '${zip}' -Force`], { cwd: 'release' });
}
console.log(`PC-Version fertig: release/${zip}`);
