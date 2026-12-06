import assert from 'node:assert/strict';
import test from 'node:test';

const { defaultWatermarkConfig, migrateWatermarkConfig } = await import('../src/stores/watermarkMigration.ts');

test('fresh settings use the ND MediaFlow watermark default', () => {
  assert.equal(defaultWatermarkConfig().textContent, 'ND MediaFlow');
});

test('verified legacy defaults migrate without changing watermark controls', () => {
  for (const legacyText of [
    '© 2026 ND ImgConverter',
    '2026 ND Image Converter',
    '© 2026 ND Image Converter',
  ]) {
    const migrated = migrateWatermarkConfig({
      enabled: true,
      isText: true,
      textContent: legacyText,
      imagePath: '/tmp/user-logo.png',
      position: 'BottomRight',
      opacity: 0.35,
      scalePercent: 13,
    });
    assert.equal(migrated.textContent, 'ND MediaFlow', legacyText);
    assert.deepEqual(
      {
        enabled: migrated.enabled,
        isText: migrated.isText,
        imagePath: migrated.imagePath,
        position: migrated.position,
        opacity: migrated.opacity,
        scalePercent: migrated.scalePercent,
      },
      {
        enabled: true,
        isText: true,
        imagePath: '/tmp/user-logo.png',
        position: 'BottomRight',
        opacity: 0.35,
        scalePercent: 13,
      },
    );
  }
});

test('previously migrated settings with the missed variant are corrected', () => {
  const persistedAfterIncompleteMigration = {
    enabled: true,
    isText: true,
    textContent: '© 2026 ND Image Converter',
    imagePath: null,
    position: 'BottomRight',
    opacity: 0.35,
    scalePercent: 13,
  };
  const migrated = migrateWatermarkConfig(persistedAfterIncompleteMigration);
  assert.equal(migrated.textContent, 'ND MediaFlow');
});

test('custom text and logo mode are preserved', () => {
  assert.equal(migrateWatermarkConfig({ isText: true, textContent: 'My family archive' }).textContent, 'My family archive');
  const logoMode = migrateWatermarkConfig({
    enabled: true,
    isText: false,
    textContent: '© 2026 ND Image Converter',
    imagePath: '/tmp/custom-logo.png',
    position: 'BottomRight',
    opacity: 0.35,
    scalePercent: 13,
  });
  assert.equal(logoMode.textContent, '© 2026 ND Image Converter');
  assert.equal(logoMode.imagePath, '/tmp/custom-logo.png');
});

test('migration is idempotent across repeated hydration', () => {
  const first = migrateWatermarkConfig({ textContent: '2026 ND Image Converter', isText: true });
  const second = migrateWatermarkConfig(first);
  assert.deepEqual(second, first);
});
