import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projDir = path.resolve(__dirname, '..');
const remotionCli = path.join(projDir, 'node_modules/@remotion/cli/remotion-cli.js');

const frames = [
  { f: 740, name: 'shot4-frame740.png' },
  { f: 900, name: 'shot5-frame900.png' },
  { f: 1060, name: 'shot6-frame1060.png' },
  { f: 1220, name: 'shot7-frame1220.png' },
];

for (const item of frames) {
  console.log(`Rendering ${item.name} at frame ${item.f}...`);
  const res = spawnSync(
    process.execPath,
    [remotionCli, 'still', 'src/index.ts', 'DocNexusPromo', `out/qa/${item.name}`, `--frame=${item.f}`],
    { cwd: projDir, stdio: 'inherit' }
  );
  if (res.status !== 0) {
    console.error(`Failed on frame ${item.f}`);
    process.exit(res.status ?? 1);
  }
}

console.log('All remaining stills rendered successfully!');
