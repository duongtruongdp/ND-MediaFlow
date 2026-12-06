import test from 'node:test';
import assert from 'node:assert/strict';
import { generateCask } from './generate-homebrew-cask.mjs';

const values = {
  version: '0.9.2',
  armUrl: 'https://github.com/duongtruongdp/ND-MediaFlow/releases/download/v0.9.2/ND-Image-Converter_0.9.2_macos-arm64.dmg',
  armSha256: 'a'.repeat(64),
  intelUrl: 'https://github.com/duongtruongdp/ND-MediaFlow/releases/download/v0.9.2/ND-Image-Converter_0.9.2_macos-x64.dmg',
  intelSha256: 'b'.repeat(64),
};

test('generates architecture-aware cask content without unchecked downloads', () => {
  const cask = generateCask(values);
  assert.match(cask, /sha256 arm: "a{64}", intel: "b{64}"/);
  assert.match(cask, /url arm:/);
  assert.match(cask, /ND Image Converter\.app/);
});

test('supports the ND MediaFlow bundle name without changing the legacy cask token', () => {
  const cask = generateCask({
    ...values,
    version: '1.0.0',
    armUrl: 'https://github.com/duongtruongdp/ND-MediaFlow/releases/download/v1.0.0/ND-MediaFlow_1.0.0_macos-arm64.dmg',
    intelUrl: 'https://github.com/duongtruongdp/ND-MediaFlow/releases/download/v1.0.0/ND-MediaFlow_1.0.0_macos-x64.dmg',
    appName: 'ND MediaFlow',
  });
  assert.match(cask, /name "ND MediaFlow"/);
  assert.match(cask, /app "ND MediaFlow\.app"/);
  assert.match(cask, /cask "nd-image-converter"/);
});

test('rejects unresolved URLs and checksums', () => {
  assert.throws(() => generateCask({ ...values, armUrl: '<verified-arm64-dmg-url>' }), /unresolved/i);
  assert.throws(() => generateCask({ ...values, intelSha256: 'not-a-checksum' }), /64-character SHA-256/i);
  assert.throws(() => generateCask({ ...values, armUrl: 'https://github.com/other/project/releases/download/v0.9.2/app.dmg' }), /official GitHub release asset/i);
});
