import assert from 'node:assert/strict';
import test from 'node:test';
import { localizeWorkflowError } from '../src/i18n/workflowError.ts';
import { en } from '../src/i18n/en.ts';
import { vi } from '../src/i18n/vi.ts';

const translator = (dictionary) => (key, values = {}) =>
  Object.entries(values).reduce((text, [name, value]) => text.replaceAll('{' + name + '}', String(value)), dictionary[key]);

test('known errors are translated and technical details survive', () => {
  for (const dictionary of [en, vi]) {
    const t = translator(dictionary);
    assert.equal(localizeWorkflowError(new Error('Choose an output folder before starting.'), t), dictionary['workflowError.folderRequired']);
    assert.ok(localizeWorkflowError('Output folder is not writable: /tmp/my file', t).includes('/tmp/my file'));
    assert.ok(localizeWorkflowError('Output already exists: /tmp/existing.mp4', t).includes('/tmp/existing.mp4'));
    assert.ok(localizeWorkflowError('Could not publish clip: EEXIST', t).includes('EEXIST'));
    assert.ok(localizeWorkflowError('ffmpeg unavailable: ENOENT', t).includes('ENOENT'));
    assert.ok(localizeWorkflowError('FFmpeg failed to export GIF: codec xyz', t).includes('codec xyz'));
    assert.equal(localizeWorkflowError('Rendering cancelled by user.', t), dictionary['workflowError.cancelledByUser']);
    assert.equal(localizeWorkflowError('Fast Start requires an MP4 container', t), dictionary['workflowError.fastStartMp4Only']);
    assert.equal(localizeWorkflowError('ProRes 422 HQ requires a MOV container', t), dictionary['workflowError.proresMovOnly']);
    assert.equal(localizeWorkflowError('Unexpected error /tmp/a.mp4', t), 'Unexpected error /tmp/a.mp4');
  }
  assert.notEqual(localizeWorkflowError('Input video not found', translator(en)), localizeWorkflowError('Input video not found', translator(vi)));
  assert.notEqual(localizeWorkflowError('ProRes 422 HQ requires a MOV container', translator(en)), localizeWorkflowError('ProRes 422 HQ requires a MOV container', translator(vi)));
});
