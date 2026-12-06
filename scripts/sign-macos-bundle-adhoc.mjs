import { existsSync, lstatSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

if (process.platform !== 'darwin') throw new Error('sign-macos-bundle-adhoc.mjs must run on macOS.');

const app = resolve(process.argv[2] || '');
if (!app || !app.endsWith('.app') || !existsSync(app)) throw new Error(`Existing .app bundle is required: ${app}`);

const run = (command, args, label) => {
  const result = spawnSync(command, args, { encoding: 'utf8' });
  if (result.error || result.status !== 0) {
    throw new Error(`${label} failed: ${result.error?.message || result.stderr || result.stdout || result.status}`);
  }
  return result.stdout.trim();
};

const contents = join(app, 'Contents');
const infoPlist = join(contents, 'Info.plist');
const executableName = run('plutil', ['-extract', 'CFBundleExecutable', 'raw', '-o', '-', infoPlist], 'Read CFBundleExecutable');
const mainExecutable = join(contents, 'MacOS', executableName);
if (!existsSync(mainExecutable)) throw new Error(`Bundle executable is missing: ${mainExecutable}`);

const walk = (directory) => {
  if (!existsSync(directory)) return [];
  const result = [];
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    const stat = lstatSync(path);
    if (stat.isSymbolicLink()) continue;
    if (stat.isDirectory()) result.push(...walk(path));
    else result.push(path);
  }
  return result;
};

const nestedRoots = ['Frameworks', 'PlugIns', 'XPCServices', 'Helpers'].map((name) => join(contents, name));
nestedRoots.push(join(contents, 'Resources', 'binaries'));
const nestedMachO = nestedRoots.flatMap(walk).filter((path) => {
  const result = spawnSync('file', [path], { encoding: 'utf8' });
  return result.status === 0 && /Mach-O/.test(result.stdout);
});

const verifiedNested = [];
const signedNested = [];
for (const path of nestedMachO) {
  const verification = spawnSync('codesign', ['--verify', '--strict', path], { encoding: 'utf8' });
  if (verification.status === 0) verifiedNested.push(path);
  else {
    run('codesign', ['--force', '--sign', '-', '--timestamp=none', path], `Ad-hoc sign nested code ${path}`);
    signedNested.push(path);
  }
}

run('codesign', ['--force', '--sign', '-', '--timestamp=none', mainExecutable], 'Ad-hoc sign application executable');
run('codesign', ['--force', '--sign', '-', '--timestamp=none', app], 'Seal application bundle');
run('codesign', ['--verify', '--deep', '--strict', '--verbose=4', app], 'Verify sealed application bundle');

console.log(JSON.stringify({
  app,
  mainExecutable,
  nestedMachO: nestedMachO.length,
  preservedNestedSignatures: verifiedNested.length,
  adHocSignedNested: signedNested.length,
  signature: 'ad-hoc',
  verification: 'codesign --verify --deep --strict --verbose=4 passed',
}, null, 2));
