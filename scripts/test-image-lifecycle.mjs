import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const store = readFileSync(new URL('../src/stores/fileStore.ts', import.meta.url), 'utf8');
const backend = readFileSync(new URL('../src-tauri/src/lib.rs', import.meta.url), 'utf8');
const payload = readFileSync(new URL('../src-tauri/src/models/conversion.rs', import.meta.url), 'utf8');

test('image batches carry an identity and reconcile backend terminal results', () => {
  assert.match(app, /batchId,\n\s+files:/);
  assert.match(app, /invoke<ProgressPayload\[\]>\('start_batch_conversion'/);
  assert.match(app, /results\.forEach\(applyProgressPayload\)/);
  assert.match(app, /payload\.batchId !== batch\.id/);
  assert.match(app, /Conversion finished without a terminal result/);
});

test('cancellation emits a terminal result for skipped files', () => {
  assert.match(backend, /cancelled: true/);
  assert.match(backend, /Conversion cancelled before processing started/);
  assert.match(backend, /Result<Vec<ProgressPayload>, String>/);
  assert.match(payload, /pub batch_id: String/);
  assert.match(payload, /pub cancelled: bool/);
});

test('terminal image states cannot regress and Clear All invalidates the batch', () => {
  assert.match(store, /f\.status === 'completed' \|\| f\.status === 'failed' \|\| f\.status === 'cancelled'/);
  assert.match(app, /activeImageBatchRef\.current = null;\n\s+clearFiles\(\);\n\s+setSelectedComparisonItem\(null\)/);
  assert.match(app, /disabled=\{files\.length === 0 \|\| hasActiveImageConversion\}/);
});

test('Clear All is localized and visible beside the Image queue count', () => {
  assert.match(app, /<span>\{t\('common\.clearAll'\)\}<\/span>/);
  assert.match(readFileSync(new URL('../src/i18n/en.ts', import.meta.url), 'utf8'), /'common\.clearAll': 'Clear All'/);
  assert.match(readFileSync(new URL('../src/i18n/vi.ts', import.meta.url), 'utf8'), /'common\.clearAll': 'Xóa tất cả'/);
});
