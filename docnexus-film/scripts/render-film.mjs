import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projDir = path.resolve(__dirname, '..');
const remotionCli = path.join(projDir, 'node_modules/@remotion/cli/remotion-cli.js');
const entryPoint = path.join(projDir, 'src/index.ts');

console.log('--- RENDERING VERSION 1: FULL PROMO (WITH BGM) ---');
const res1 = spawnSync(
  process.execPath,
  [
    remotionCli,
    'render',
    entryPoint,
    'DocNexusPromo',
    path.join(projDir, 'out/promo.mp4'),
    '--concurrency=4',
    '--gl=angle',
  ],
  { cwd: projDir, stdio: 'inherit' }
);

if (res1.status !== 0) {
  console.error('Render version 1 failed!');
  process.exit(res1.status ?? 1);
}

console.log('--- RENDERING VERSION 2: NO-BGM PROMO (SFX ONLY) ---');
const res2 = spawnSync(
  process.execPath,
  [
    remotionCli,
    'render',
    entryPoint,
    'DocNexusPromo',
    path.join(projDir, 'out/promo-nobgm.mp4'),
    `--props=${path.join(projDir, 'props-nobgm.json')}`,
    '--concurrency=4',
    '--gl=angle',
  ],
  { cwd: projDir, stdio: 'inherit' }
);

if (res2.status !== 0) {
  console.error('Render version 2 failed!');
  process.exit(res2.status ?? 1);
}

console.log('ALL RENDERS COMPLETED SUCCESSFULLY!');
