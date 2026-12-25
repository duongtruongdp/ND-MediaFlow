import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { OutputFormat, ResizeMode } from '../types/conversion';
import { VideoAudioCodec, VideoCodec, VideoOutputFormat, VideoRateControl } from '../types/video';
import type { Locale } from '../i18n/types';
import { defaultWatermarkConfig, migrateWatermarkConfig } from './watermarkMigration';

export type WatermarkPosition =
  | 'TopLeft'
  | 'TopCenter'
  | 'TopRight'
  | 'CenterLeft'
  | 'Center'
  | 'CenterRight'
  | 'BottomLeft'
  | 'BottomCenter'
  | 'BottomRight';

export interface WatermarkConfig {
  enabled: boolean;
  isText: boolean;
  textContent: string;
  imagePath: string | null;
  position: WatermarkPosition;
  opacity: number;
  scalePercent: number;
}

export interface Preset {
  id: string;
  name: string;
  format: OutputFormat;
  quality: number;
  resizeMode: ResizeMode;
  targetWidth?: number;
  scalePercentage?: number;
}

export const DEFAULT_PRESETS: Preset[] = [
  { id: 'web-optimized', name: 'Web Opt', format: 'webp', quality: 80, resizeMode: 'original' },
  { id: 'hd-share', name: 'HD Share', format: 'jpeg', quality: 85, resizeMode: 'width', targetWidth: 1920 },
  { id: 'lossless-png', name: 'PNG Max', format: 'png', quality: 100, resizeMode: 'original' },
];

export interface ConversionSettings {
  format: OutputFormat;
  quality: number;
  resizeMode: ResizeMode;
  targetWidth?: number;
  scalePercentage?: number;
  maintainAspectRatio: boolean;
  outputDirectory: string | null;
  defaultOutputDirectory: string | null;
  useDefaultOutputDirectory: boolean;
  colorSpace: string;
  activePresetId: string | null;
  stripMetadata: boolean;
  watermark: WatermarkConfig;
  theme: 'dark' | 'light';
  language: Locale;
  videoOutputFormat: VideoOutputFormat;
  videoCodec: VideoCodec;
  videoQuality: number;
  videoAudio: boolean;
  videoForceCfr: boolean;
  videoTargetFps: string;
  videoRateControl: VideoRateControl;
  videoCrf: number;
  videoBitrateKbps: number;
  videoAudioCodec: VideoAudioCodec;
  videoAudioBitrateKbps: number;
  videoFastStart: boolean;
  videoMaxHeight: number | null;
}

export interface SettingsState extends ConversionSettings {
  setFormat: (format: OutputFormat) => void;
  setQuality: (quality: number) => void;
  setResizeMode: (mode: ResizeMode) => void;
  setTargetWidth: (width?: number) => void;
  setScalePercentage: (scale?: number) => void;
  setMaintainAspectRatio: (maintain: boolean) => void;
  setOutputDirectory: (dir: string | null) => void;
  setDefaultOutputDirectory: (dir: string | null) => void;
  setUseDefaultOutputDirectory: (enabled: boolean) => void;
  setColorSpace: (cs: string) => void;
  applyPreset: (preset: Preset) => void;
  setStripMetadata: (strip: boolean) => void;
  setWatermark: (watermark: WatermarkConfig) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  setLanguage: (language: Locale) => void;
  setVideoProfile: (profile: Partial<Pick<ConversionSettings, 'videoOutputFormat' | 'videoCodec' | 'videoQuality' | 'videoAudio' | 'videoForceCfr' | 'videoTargetFps' | 'videoRateControl' | 'videoCrf' | 'videoBitrateKbps' | 'videoAudioCodec' | 'videoAudioBitrateKbps' | 'videoFastStart' | 'videoMaxHeight'>>) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      format: 'webp',
      quality: 85,
      resizeMode: 'original',
      targetWidth: undefined,
      scalePercentage: undefined,
      maintainAspectRatio: true,
      outputDirectory: null,
      defaultOutputDirectory: null,
      useDefaultOutputDirectory: false,
      colorSpace: 'srgb',
      activePresetId: null,

      stripMetadata: true,
      watermark: defaultWatermarkConfig(),
      theme: 'dark',
      language: 'en',
      videoOutputFormat: 'webm',
      videoCodec: 'vp9',
      videoQuality: 80,
      videoAudio: true,
      videoForceCfr: false,
      videoTargetFps: '30',
      videoRateControl: 'crf',
      videoCrf: 32,
      videoBitrateKbps: 4000,
      videoAudioCodec: 'aac',
      videoAudioBitrateKbps: 128,
      videoFastStart: false,
      videoMaxHeight: null,

      setFormat: (format) => set({ format, activePresetId: null }),
      setQuality: (quality) => set({ quality, activePresetId: null }),
      setResizeMode: (resizeMode) => set({ resizeMode, activePresetId: null }),
      setTargetWidth: (targetWidth) => set({ targetWidth, activePresetId: null }),
      setScalePercentage: (scalePercentage) => set({ scalePercentage, activePresetId: null }),
      setMaintainAspectRatio: (maintainAspectRatio) => set({ maintainAspectRatio }),
      setOutputDirectory: (outputDirectory) => set({ outputDirectory }),
      setDefaultOutputDirectory: (defaultOutputDirectory) => set({ defaultOutputDirectory }),
      setUseDefaultOutputDirectory: (useDefaultOutputDirectory) => set({ useDefaultOutputDirectory }),
      setColorSpace: (colorSpace) => set({ colorSpace }),
      applyPreset: (preset) =>
        set({
          format: preset.format,
          quality: preset.quality,
          resizeMode: preset.resizeMode,
          targetWidth: preset.targetWidth,
          scalePercentage: preset.scalePercentage,
          activePresetId: preset.id,
        }),

      setStripMetadata: (stripMetadata: boolean) => set({ stripMetadata }),
      setWatermark: (watermark: WatermarkConfig) => set({ watermark }),
      setTheme: (theme) => set({ theme }),
      setLanguage: (language) => set({ language }),
      setVideoProfile: (profile) => set(profile),
    }),
    {
      name: 'nd-image-converter-settings',
      merge: (persisted, current) => {
        const restored = (persisted ?? {}) as Partial<SettingsState>;
        return {
          ...current,
          ...restored,
          watermark: migrateWatermarkConfig(restored.watermark),
          language: restored.language === 'vi' ? 'vi' : 'en',
        };
      },
    }
  )
);
