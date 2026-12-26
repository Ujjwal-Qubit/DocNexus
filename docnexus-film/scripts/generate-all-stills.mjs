import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projDir = path.resolve(__dirname, '..');
const remotionCli = path.join(projDir, 'node_modules/@remotion/cli/remotion-cli.js');
const entryPoint = path.join(projDir, 'src/index.ts');

const stills = [
  { frame: 100, name: 'shot1-frame100.png' },
  { frame: 280, name: 'shot2-frame280.png' },
  { frame: 480, name: 'shot3-frame480.png' },
  { frame: 565, name: 'shot3-frame565.png' },
  { frame: 680, name: 'shot4-frame680.png' },
  { frame: 740, name: 'shot4-frame740.png' },
  { frame: 900, name: 'shot5-frame900.png' },
  { frame: 1060, name: 'shot6-frame1060.png' },
  { frame: 1220, name: 'shot7-frame1220.png' },
];

for (const item of stills) {
  const outPath = path.join(projDir, 'out/qa', item.name);
  console.log(`Rendering ${item.name} (frame ${item.frame}) -> ${outPath}`);
  const res = spawnSync(
    process.execPath,
    [remotionCli, 'still', entryPoint, 'DocNexusPromo', outPath, `--frame=${item.frame}`],
    { cwd: projDir, stdio: 'inherit' }
  );
  if (res.status !== 0) {
    console.error(`Error rendering ${item.name}`);
  }
}

console.log('All stills generated successfully!');
