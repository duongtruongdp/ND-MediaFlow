import assert from 'node:assert/strict';
import test from 'node:test';

const { defaultWatermarkConfig, migrateWatermarkConfig } = await import('../src/stores/watermarkMigration.ts');

test('fresh settings use the ND MediaFlow watermark default', () => {
  assert.equal(defaultWatermarkConfig().textContent, 'ND MediaFlow');
});

test('verified legacy defaults migrate without changing watermark controls', () => {
  const migrated = migrateWatermarkConfig({
    enabled: true,
    isText: true,
    textContent: '© 2026 ND ImgConverter',
    imagePath: null,
    position: 'TopLeft',
    opacity: 0.4,
    scalePercent: 22,
  });
  assert.equal(migrated.textContent, 'ND MediaFlow');
  assert.deepEqual(
    { enabled: migrated.enabled, position: migrated.position, opacity: migrated.opacity, scalePercent: migrated.scalePercent },
    { enabled: true, position: 'TopLeft', opacity: 0.4, scalePercent: 22 },
  );
});

test('custom text and logo mode are preserved', () => {
  assert.equal(migrateWatermarkConfig({ isText: true, textContent: 'My family archive' }).textContent, 'My family archive');
  assert.equal(migrateWatermarkConfig({ isText: false, textContent: '2026 ND Image Converter' }).textContent, '2026 ND Image Converter');
});

test('migration is idempotent across repeated hydration', () => {
  const first = migrateWatermarkConfig({ textContent: '2026 ND Image Converter', isText: true });
  const second = migrateWatermarkConfig(first);
  assert.deepEqual(second, first);
});
