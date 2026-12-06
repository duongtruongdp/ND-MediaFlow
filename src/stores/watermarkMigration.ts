import type { WatermarkConfig } from './settingsStore';

export const CURRENT_DEFAULT_WATERMARK_TEXT = 'ND MediaFlow';

// These values are the exact defaults shipped by the historical source and
// the owner-observed persisted candidate. Do not broaden this to substring
// matching: arbitrary user-authored watermark text must remain untouched.
export const LEGACY_DEFAULT_WATERMARK_TEXTS = new Set([
  '© 2026 ND ImgConverter',
  '2026 ND Image Converter',
  '© 2026 ND Image Converter',
]);

export const defaultWatermarkConfig = (): WatermarkConfig => ({
  enabled: false,
  isText: true,
  textContent: CURRENT_DEFAULT_WATERMARK_TEXT,
  imagePath: null,
  position: 'BottomRight',
  opacity: 0.8,
  scalePercent: 15,
});

export const migrateWatermarkConfig = (
  persisted?: Partial<WatermarkConfig>,
): WatermarkConfig => {
  const watermark = { ...defaultWatermarkConfig(), ...(persisted ?? {}) };
  if (watermark.isText && LEGACY_DEFAULT_WATERMARK_TEXTS.has(watermark.textContent)) {
    watermark.textContent = CURRENT_DEFAULT_WATERMARK_TEXT;
  }
  return watermark;
};
