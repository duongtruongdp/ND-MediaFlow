import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCask } from './generate-homebrew-cask.mjs';

const values = {
  version: '1.0.0',
  armUrl: 'https://github.com/duongtruongdp/ND-MediaFlow/releases/download/v1.0.0/ND-MediaFlow_1.0.0_macos-arm64.dmg',
  armSha256: 'a'.repeat(64),
  intelUrl: 'https://github.com/duongtruongdp/ND-MediaFlow/releases/download/v1.0.0/ND-MediaFlow_1.0.0_macos-x64.dmg',
  intelSha256: 'b'.repeat(64),
};

test('generates architecture-aware cask content without unchecked downloads', () => {
  const cask = generateCask(values);
  assert.match(cask, /cask "nd-mediaflow"/);
  assert.match(cask, /sha256 arm:\s+"a{64}",\n\s+intel: "b{64}"/);
  assert.match(cask, /arch arm: "arm64", intel: "x64"/);
  assert.match(cask, /ND-MediaFlow_#\{version\}_macos-#\{arch\}\.dmg/);
  assert.match(cask, /ND MediaFlow\.app/);
});

test('uses the ND MediaFlow bundle name and canonical cask token', () => {
  const cask = generateCask({
    ...values,
    appName: 'ND MediaFlow',
  });
  assert.match(cask, /name "ND MediaFlow"/);
  assert.match(cask, /app "ND MediaFlow\.app"/);
  assert.match(cask, /cask "nd-mediaflow"/);
});

test('rejects unresolved URLs and checksums', () => {
  assert.throws(() => generateCask({ ...values, armUrl: '<verified-arm64-dmg-url>' }), /unresolved/i);
  assert.throws(() => generateCask({ ...values, intelSha256: 'not-a-checksum' }), /64-character SHA-256/i);
  assert.throws(() => generateCask({ ...values, armUrl: 'https://github.com/other/project/releases/download/v1.0.0/app.dmg' }), /official GitHub release asset/i);
});
