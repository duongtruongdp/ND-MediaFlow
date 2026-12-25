import type { TranslationKey } from './en';

type Translate = (key: TranslationKey, values?: Record<string, string | number>) => string;
const messages: Record<string, TranslationKey> = {
  "This clip has no completed output yet.": 'workflowError.noOutput',
  "A source used by this combined GIF is no longer available.": 'workflowError.missingSource',
  "This source has queued work. Finish or remove those jobs before removing it.": 'workflowError.queuedSource',
  "Please drop a supported video file.": 'workflowError.drop',
  "Those videos are already in the source list.": 'workflowError.duplicate',
  "Choose an In/Out range with a duration greater than zero.": 'workflowError.range',
  "Choose an output folder before starting.": 'workflowError.folderRequired',
  "The output folder is no longer available.": 'workflowError.folderMissing',
  "Output folder must be an absolute local path.": 'workflowError.folderAbsolute',
  "The output path is not a folder.": 'workflowError.folderInvalid',
  "Input video not found": 'workflowError.inputMissing',
  "Video codec is incompatible with the output format": 'workflowError.codecMismatch',
  "FFmpeg failed to convert the video": 'workflowError.videoFailed',
  "FFmpeg failed to render the clip": 'workflowError.clipFailed',
  "FFmpeg failed to export GIF": 'workflowError.gifFailed',
  "Invalid clip range or quality": 'workflowError.clipRange',
  "Every selected source needs audio to preserve audio across this clip. Turn audio off or choose sources with audio.": 'workflowError.clipAudio',
  "Video conversion cancelled": 'workflowError.cancelVideo',
  "Clip rendering cancelled": 'workflowError.cancelClip',
  "GIF rendering cancelled": 'workflowError.cancelGif',
  "Rendering cancelled by user.": 'workflowError.cancelledByUser',
  "A positive video bitrate is required": 'workflowError.bitrate',
  "A video conversion batch is already running": 'workflowError.batchRunning',
  "Unsupported video output format": 'workflowError.unsupportedFormat',
  "Unsupported video codec": 'workflowError.unsupportedCodec',
  "ProRes 422 HQ requires a MOV container": 'workflowError.proresMovOnly',
  "ProRes 422 HQ does not support bitrate rate control": 'workflowError.proresBitrateUnsupported',
  "24-bit PCM audio is reserved for the ProRes preset": 'workflowError.pcmProresOnly',
  "Fast Start requires an MP4 container": 'workflowError.fastStartMp4Only',
  "Invalid clip filename": 'workflowError.invalidFilename',
  "Clip output is empty": 'workflowError.outputEmpty',
  "Invalid clip source segment": 'workflowError.invalidSourceSegment',
  "Clip canvas settings are missing": 'workflowError.missingCanvas',
  "Invalid clip canvas size": 'workflowError.invalidCanvasSize',
  "Unsupported clip scaling mode": 'workflowError.unsupportedScaling',
  "A valid target FPS is required for CFR conversion": 'workflowError.targetFpsRequired',
  "FFmpeg failed to extract the still frame": 'workflowError.stillFailed',
  "Please select a video quality": 'workflowError.selectQuality',
};

export const localizeWorkflowError = (error: unknown, t: Translate): string => {
  const detail = String(error).replace(/^Error: /, '');
  if (Object.prototype.hasOwnProperty.call(messages, detail)) return t(messages[detail]);
  for (const [prefix, key] of [
    ['Output folder is not writable: ', 'workflowError.folderWrite'],
    ['Could not finish output folder check: ', 'workflowError.folderCheck'],
    ['Output already exists: ', 'workflowError.outputExists'],
    ['Could not publish video without overwriting an existing file: ', 'workflowError.publishVideoFailed'],
    ['Could not publish clip: ', 'workflowError.publishClipFailed'],
    ['ffmpeg unavailable: ', 'workflowError.ffmpegUnavailable'],
    ['FFmpeg failed to export GIF: ', 'workflowError.gifFailed'],
  ] as const) {
    if (detail.startsWith(prefix)) {
      const diagnostic = detail.slice(prefix.length);
      return key === 'workflowError.gifFailed' ? `${t(key)}: ${diagnostic}` : t(key, { detail: diagnostic });
    }
  }
  return detail;
};
