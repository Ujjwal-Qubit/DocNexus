import { spawnSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projDir = path.resolve(__dirname, '..');
const remotionCli = path.join(projDir, 'node_modules/@remotion/cli/remotion-cli.js');

const args = process.argv.slice(2);
console.log('Running Remotion with args:', args.join(' '));

const res = spawnSync(process.execPath, [remotionCli, ...args], {
  cwd: projDir,
  stdio: 'inherit',
});

if (res.status !== 0) {
  process.exit(res.status ?? 1);
}
