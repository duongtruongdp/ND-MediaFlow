import type { VideoCodec, VideoOutputFormat } from '../../types/video';

export const codecsForFormat = (format: VideoOutputFormat): VideoCodec[] => format === 'webm'
  ? ['vp8', 'vp9', 'av1']
  : format === 'mov' ? ['h264', 'h265', 'prores-422-hq']
  : format === 'mkv' ? ['h264', 'h265', 'vp8', 'vp9', 'av1'] : ['h264', 'h265', 'av1'];

export const defaultCodecForFormat = (format: VideoOutputFormat): VideoCodec =>
  format === 'webm' ? 'vp9' : 'h264';

export type VideoQualityPreset = 'smaller' | 'balanced' | 'higher';
export type VideoQualityPresetSelection = VideoQualityPreset | 'custom';
export const matchingQualityPreset = (codec: VideoCodec, rateControl: string, crf: number): VideoQualityPreset | null => {
  if (codec === 'prores-422-hq' || rateControl !== 'crf') return null;
  return (['smaller', 'balanced', 'higher'] as const).find((preset) => crfForPreset(codec, preset) === crf) ?? null;
};
export const qualityPresetSelection = (codec: VideoCodec, rateControl: string, crf: number): VideoQualityPresetSelection =>
  matchingQualityPreset(codec, rateControl, crf) ?? 'custom';
export const crfForPreset = (codec: VideoCodec, preset: VideoQualityPreset): number => {
  const values: Record<VideoCodec, [number, number, number]> = {
    h264: [28, 23, 18], h265: [30, 25, 20],
    vp8: [42, 32, 24], vp9: [42, 32, 24], av1: [40, 30, 22],
    'prores-422-hq': [0, 0, 0],
  };
  return values[codec][preset === 'smaller' ? 0 : preset === 'balanced' ? 1 : 2];
};
