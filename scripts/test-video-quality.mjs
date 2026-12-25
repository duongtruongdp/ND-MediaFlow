import assert from 'node:assert/strict';
import test from 'node:test';
import { codecsForFormat, crfForPreset, defaultCodecForFormat, matchingQualityPreset, qualityPresetSelection } from '../src/components/video/videoQuality.ts';

test('each output format offers compatible codecs and a supported default', () => {
  for (const format of ['mp4', 'mov', 'mkv', 'webm']) {
    assert.ok(codecsForFormat(format).includes(defaultCodecForFormat(format)));
  }
  assert.deepEqual(codecsForFormat('webm'), ['vp8', 'vp9', 'av1']);
  assert.ok(!codecsForFormat('mp4').includes('prores-422-hq'));
});

test('quality presets move CRF toward higher quality for each adjustable codec', () => {
  for (const codec of ['h264', 'h265', 'vp8', 'vp9', 'av1']) {
    assert.ok(crfForPreset(codec, 'smaller') > crfForPreset(codec, 'balanced'));
    assert.ok(crfForPreset(codec, 'balanced') > crfForPreset(codec, 'higher'));
  }
});

test('preset selection follows the actual codec, rate mode and advanced CRF', () => {
  for (const codec of ['h264', 'h265', 'vp8', 'vp9', 'av1']) {
    for (const preset of ['smaller', 'balanced', 'higher']) {
      const crf = crfForPreset(codec, preset);
      assert.equal(matchingQualityPreset(codec, 'crf', crf), preset);
      assert.equal(qualityPresetSelection(codec, 'crf', crf), preset);
      assert.equal(matchingQualityPreset(codec, 'bitrate', crf), null);
      assert.equal(qualityPresetSelection(codec, 'bitrate', crf), 'custom');
    }
    assert.equal(matchingQualityPreset(codec, 'crf', 7), null);
    assert.equal(qualityPresetSelection(codec, 'crf', 7), 'custom');
  }
  assert.equal(matchingQualityPreset('prores-422-hq', 'crf', 0), null);
  assert.equal(qualityPresetSelection('prores-422-hq', 'crf', 0), 'custom');
});

test('switching codecs updates matching preset when CRF differs across codecs', () => {
  const h264Balanced = crfForPreset('h264', 'balanced');
  assert.equal(qualityPresetSelection('h264', 'crf', h264Balanced), 'balanced');
  assert.equal(qualityPresetSelection('h265', 'crf', h264Balanced), 'custom');
  assert.equal(qualityPresetSelection('vp9', 'crf', h264Balanced), 'custom');
  assert.equal(qualityPresetSelection('av1', 'crf', h264Balanced), 'custom');
});
