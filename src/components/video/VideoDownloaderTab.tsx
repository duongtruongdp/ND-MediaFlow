import { localizeWorkflowError } from '../../i18n/workflowError';
import { useEffect, useMemo, useRef, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWebview } from '@tauri-apps/api/webview';
import { openNativeDialog } from '../ui/nativeDialog';
import { useOutputFolder } from '../ui/useOutputFolder';
import { openPath, revealItemInDir } from '@tauri-apps/plugin-opener';
import { Check, ChevronDown, CircleAlert, CloudDownload, FolderOpen, Loader2, Plus, Search } from 'lucide-react';
import { useMediaDownloadStore, type MediaDownloadJob } from '../../stores/mediaDownloadStore';
import { clampDownloaderSetting, parseMediaUrls, selectedIndexExpression } from './downloaderUtils';

// Playlist snapshots preserve the selectedIndexExpression(source.selectedPlaylist) semantics.
// Gallery queue snapshots preserve selectedIndices: isGallery ? source.selectedGallery.
import { useShortcutHandlers } from '../../shortcuts/useShortcutHandlers';
import { useTranslation } from '../../i18n';
import { useDistributionPolicy } from '../../distributionPolicy';


type Variant = { formatId: string; label: string; resolution?: string; height?: number; container?: string; videoCodec?: string; audioAvailable: boolean; audioOnly?: boolean; estimatedFilesize?: number };
type PlaylistItem = { index: number; id: string; title: string; url?: string; duration?: number; thumbnail?: string; estimatedFilesize?: number };
type Metadata = { title: string; duration?: number; thumbnail?: string; uploader?: string; source?: string; poTokenProvider?: string; mediaKind?: string; collectionCount?: number; items?: PlaylistItem[]; variants: Variant[] };
type GalleryItem = { index: number; title: string; url: string; extension?: string; estimatedFilesize?: number; thumbnail?: string };
type GalleryMetadata = { title: string; items: GalleryItem[] };
type ErrorState = { kind: string; message: string; details?: string };
type Analysis = { id: string; url: string; kind: 'video' | 'gallery'; metadata?: Metadata; gallery?: GalleryMetadata; selectedPlaylist: number[]; selectedGallery: number[]; error?: ErrorState };
type Progress = { jobId?: string; status: string; percent?: number; detail?: string; downloadedBytes?: number; totalBytes?: number; completedItems?: number; totalItems?: number; speed?: string };

const AUTH_BROWSERS = [
  { value: 'none', labelKey: 'downloader.noSignIn' as const }, { value: 'chrome', label: 'Chrome' }, { value: 'chromium', label: 'Chromium' },
  { value: 'edge', label: 'Edge' }, { value: 'firefox', label: 'Firefox' }, { value: 'brave', label: 'Brave' },
];
const FORMATS = [
  { value: 'mp4', labelKey: 'downloader.formatMp4' as const }, { value: 'original', labelKey: 'downloader.formatOriginal' as const }, { value: 'webm', labelKey: 'downloader.formatWebm' as const },
  { value: 'mp3', labelKey: 'downloader.formatMp3' as const }, { value: 'm4a', labelKey: 'downloader.formatM4a' as const },
];
const MAX_VISIBLE_ITEMS = 40;
const ACTIVE_STATUSES = new Set(['analyzing', 'downloading', 'processing']);

const formatDuration = (value?: number) => {
  if (value == null || !Number.isFinite(value) || value < 0) return '—';
  const totalSeconds = Math.floor(value); const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60); const seconds = totalSeconds % 60;
  return `${hours > 0 ? `${hours}:` : ''}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};
const formatBytes = (value?: number | null) => {
  if (value == null || !Number.isFinite(value) || value < 0) return null;
  if (value < 1024) return `${value} B`;
  const units = ['KB', 'MB', 'GB']; let amount = value; let unit = -1;
  while (amount >= 1024 && unit < units.length - 1) { amount /= 1024; unit += 1; }
  return `${amount.toFixed(amount >= 10 ? 0 : 1)} ${units[unit]}`;
};
const parseDownloaderError = (value: unknown, fallbackKind: string): ErrorState => {
  const raw = String(value);
  try { const parsed = JSON.parse(raw) as ErrorState; if (parsed.message) return parsed; } catch { /* IPC errors are often plain strings. */ }
  return { kind: fallbackKind, message: raw.slice(0, 280) };
};
const safeOutput = (value: string) => value.length > 0 && !value.includes('\0') && !/^https?:\/\//i.test(value);

const SelectControl = ({ label, value, options, onChange, disabled = false }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void; disabled?: boolean }) => {
  const { t } = useTranslation();
  const distributionPolicy = useDistributionPolicy();
  if (label === 'Browser sign-in' && !distributionPolicy.browserCookieImport) return null;
  const displayLabel = ({ 'Browser sign-in': 'downloader.browserSignIn', 'Parallel downloads': 'downloader.parallel', 'Connections per download': 'downloader.connections', Format: 'converter.format', Quality: 'converter.quality' } as const)[label as 'Browser sign-in' | 'Parallel downloads' | 'Connections per download' | 'Format' | 'Quality'];
  const current = options.find((option) => option.value === value) || options[0];
  return <div className="min-w-0 flex-1"><span className="mb-1 block text-[10px] font-medium uppercase tracking-wide theme-text-muted">{displayLabel ? t(displayLabel) : label}</span><details className="group relative" onClick={(event) => { if (disabled) event.preventDefault(); }}><summary className={`theme-surface-control flex h-9 cursor-pointer list-none items-center gap-2 rounded-lg border px-2.5 text-xs ${disabled ? 'cursor-not-allowed opacity-50' : ''}`} aria-label={displayLabel ? t(displayLabel) : label}><span className="min-w-0 flex-1 truncate">{current?.label || t('downloader.choose')}</span><ChevronDown className="h-3.5 w-3.5 shrink-0 theme-text-muted transition-transform group-open:rotate-180" /></summary>{!disabled && <div className="theme-surface-elevated absolute left-0 right-0 z-30 mt-1 max-h-64 overflow-auto rounded-lg border p-1 shadow-xl">{options.map((option) => <button type="button" key={option.value} onClick={() => onChange(option.value)} className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-xs hover:bg-blue-500/10"><Check className={`h-3.5 w-3.5 ${option.value === value ? 'text-blue-400' : 'opacity-0'}`} />{option.label}</button>)}</div>}</details></div>;
};
const Thumbnail = ({ src, alt = '' }: { src?: string | null; alt?: string }) => src ? <img src={src} alt={alt} loading="lazy" className="h-10 w-14 shrink-0 rounded-md bg-black/30 object-cover" /> : <div className="flex h-10 w-14 shrink-0 items-center justify-center rounded-md bg-black/20 text-[10px] theme-text-muted">MEDIA</div>;

export const VideoDownloaderTab = ({ active = true }: { active?: boolean }) => {
  const { t } = useTranslation();
  const distributionPolicy = useDistributionPolicy();
  const authBrowserOptions = useMemo(() => AUTH_BROWSERS.map((item) => ({ value: item.value, label: 'labelKey' in item && item.labelKey ? t(item.labelKey) : item.label })), [t]);
  const formatOptions = useMemo(() => FORMATS.map((item) => ({ value: item.value, label: t(item.labelKey) })), [t]);
  const [urlText, setUrlText] = useState(''); const [authBrowser, setAuthBrowser] = useState('none'); const [includePlaylist, setIncludePlaylist] = useState(true);
  const [analyses, setAnalyses] = useState<Analysis[]>([]); const [format, setFormat] = useState('mp4'); const [quality, setQuality] = useState('best');
  const { folder: directory, setSelection: setDirectory, requireFolder } = useOutputFolder('downloader');
  const [parallel, setParallel] = useState('2'); const [connections, setConnections] = useState('4'); const [busy, setBusy] = useState(false); const [error, setError] = useState<ErrorState | null>(null); const [progress, setProgress] = useState<Progress | null>(null);
  const jobs = useMediaDownloadStore((state) => state.jobs); const addJob = useMediaDownloadStore((state) => state.add); const updateJob = useMediaDownloadStore((state) => state.update); const removeJob = useMediaDownloadStore((state) => state.remove); const clearCompleted = useMediaDownloadStore((state) => state.clearCompleted); const retryJob = useMediaDownloadStore((state) => state.retry);
  const runningJobs = useRef(new Set<string>()); const queuedProgress = useRef(new Map<string, Progress>()); const progressTimer = useRef<number | null>(null);
  const videoSources = analyses.filter((source) => source.kind === 'video' && source.metadata);
  const qualityOptions = useMemo(() => { const variants = videoSources[0]?.metadata?.variants || []; const visible = variants.filter((variant) => !variant.audioOnly && (format === 'original' || !['mp4', 'webm'].includes(format) || variant.container === format)); return [{ value: 'best', label: t('downloader.bestAvailable') }, ...visible.map((variant) => ({ value: variant.formatId, label: variant.label }))]; }, [videoSources, format, t]);
  useEffect(() => { if (!qualityOptions.some((option) => option.value === quality)) setQuality('best'); }, [qualityOptions, quality]);
  const updateAnalysis = (id: string, patch: Partial<Analysis>) => setAnalyses((current) => current.map((source) => source.id === id ? { ...source, ...patch } : source));
  const analyze = async () => {
    const urls = parseMediaUrls(urlText); if (!urls.length || busy) return; setBusy(true); setError(null); setProgress(null); setAnalyses([]); const next: Analysis[] = [];
    for (const url of urls) {
      try { const metadata = await invoke<Metadata>('analyze_video_url', { request: { url, authBrowser: distributionPolicy.browserCookieImport && authBrowser !== 'none' ? authBrowser : null, includePlaylist } }); next.push({ id: crypto.randomUUID(), url, kind: 'video', metadata, selectedPlaylist: metadata.items?.map((item) => item.index) || [], selectedGallery: [] }); }
      catch (videoReason) { try { const gallery = await invoke<GalleryMetadata>('analyze_gallery_url', { request: { url, authBrowser: distributionPolicy.browserCookieImport && authBrowser !== 'none' ? authBrowser : null } }); next.push({ id: crypto.randomUUID(), url, kind: 'gallery', gallery, selectedPlaylist: [], selectedGallery: gallery.items.map((item) => item.index) }); } catch (galleryReason) { next.push({ id: crypto.randomUUID(), url, kind: 'video', selectedPlaylist: [], selectedGallery: [], error: parseDownloaderError(galleryReason || videoReason, t('downloader.downloadProblem')) }); } }
    }
    setAnalyses(next); setBusy(false); return next;
  };
  const chooseDirectory = async () => { const selected = await openNativeDialog({ directory: true, multiple: false }); if (typeof selected === 'string') setDirectory(selected); };
  const selectionFor = (source: Analysis) => { const variant = source.metadata?.variants.find((candidate) => candidate.formatId === quality && !candidate.audioOnly); if (format === 'mp3' || format === 'm4a') return { formatId: 'audio-only', audioAvailable: true, maxHeight: null, container: null, audioFormat: format, qualityLabel: format.toUpperCase() }; if (format === 'original') return { formatId: 'best', audioAvailable: true, maxHeight: null, container: null, audioFormat: null, qualityLabel: t('downloader.formatOriginal') }; if (quality !== 'best' && variant) return { formatId: variant.formatId, audioAvailable: variant.audioAvailable, maxHeight: variant.height ?? null, container: variant.container ?? format, audioFormat: null, qualityLabel: variant.label }; return { formatId: 'best', audioAvailable: true, maxHeight: null, container: format, audioFormat: null, qualityLabel: t('downloader.bestAvailable') }; };
  const addSources = async (all = false, candidates = analyses) => {
    try { await requireFolder(); } catch (reason) { setError({ kind: t('downloader.outputFolderTitle'), message: localizeWorkflowError(reason, t) }); return; }
    if (!candidates.length) return; const selectedSources = candidates.filter((source) => !source.error && (source.kind === 'video' ? source.metadata && (source.metadata.mediaKind !== 'playlist' || source.selectedPlaylist.length > 0) : source.gallery && source.selectedGallery.length > 0));
    const sources = all ? candidates.filter((source) => !source.error) : selectedSources;
    if (!sources.length) { setError({ kind: t('downloader.nothingSelected'), message: t('downloader.selectItemPrompt') }); return; }
    for (const source of sources) { const isGallery = source.kind === 'gallery'; const metadata = source.metadata; const selectedPlaylist = all && !isGallery ? metadata?.items?.map((item) => item.index) || [] : source.selectedPlaylist; const selectedGallery = all && isGallery ? source.gallery?.items.map((item) => item.index) || [] : source.selectedGallery; const selection = !isGallery ? selectionFor(source) : null; addJob({ id: crypto.randomUUID(), kind: isGallery ? 'gallery' : 'video', url: source.url, title: isGallery ? source.gallery?.title || t('downloader.imageGallery') : metadata?.title || t('downloader.untitledMedia'), thumbnail: isGallery ? source.gallery?.items.find((item) => selectedGallery.includes(item.index))?.thumbnail : metadata?.thumbnail, source: metadata?.source || null, formatLabel: isGallery ? t('downloader.images') : formatOptions.find((item) => item.value === format)?.label, qualityLabel: selection?.qualityLabel, formatId: selection?.formatId, audioFormat: selection?.audioFormat, audioAvailable: selection?.audioAvailable, maxHeight: selection?.maxHeight, container: selection?.container, authBrowser: distributionPolicy.browserCookieImport && authBrowser !== 'none' ? authBrowser : null, outputDirectory: directory || null, playlist: !isGallery && metadata?.mediaKind === 'playlist', playlistItems: !isGallery && metadata?.mediaKind === 'playlist' ? selectedIndexExpression(selectedPlaylist) : null, selectedIndices: isGallery ? selectedGallery : undefined, parallelDownloads: clampDownloaderSetting(Number(parallel), 1, 4), connections: clampDownloaderSetting(Number(connections), 1, 16), status: 'queued', progress: 0, createdAt: Date.now() }); }
    setError(null);
    return true;
  };
  const runJob = async (job: MediaDownloadJob) => {
    if (runningJobs.current.has(job.id)) return; runningJobs.current.add(job.id); updateJob(job.id, { status: 'analyzing', progress: 0, error: undefined });
    try { updateJob(job.id, { status: 'downloading', detail: t('downloader.starting') }); const output = job.kind === 'gallery' ? await invoke<string>('download_gallery_url', { jobId: job.id, request: { url: job.url, authBrowser: job.authBrowser, outputDirectory: job.outputDirectory, selectedIndices: job.selectedIndices } }) : await invoke<string>('download_video_url', { jobId: job.id, request: { url: job.url, formatId: job.formatId || 'best', audioAvailable: job.audioAvailable ?? true, maxHeight: job.maxHeight ?? null, container: job.container ?? null, authBrowser: job.authBrowser, outputDirectory: job.outputDirectory, playlist: job.playlist ?? false, playlistItems: job.playlistItems ?? null, audioFormat: job.audioFormat ?? null, connections: job.connections ?? null } }); updateJob(job.id, { status: 'completed', progress: 100, outputPath: output, detail: output }); }
    catch (reason) { const current = useMediaDownloadStore.getState().jobs.find((candidate) => candidate.id === job.id); if (current?.status !== 'cancelled') updateJob(job.id, { status: 'failed', error: parseDownloaderError(reason, t('downloader.downloadProblem')).message, detail: undefined }); }
    finally { runningJobs.current.delete(job.id); }
  };
  useEffect(() => { if (!active) return; const queued = jobs.filter((job) => job.status === 'queued'); const limit = Math.max(1, Math.min(4, queued[0]?.parallelDownloads || 2)); queued.slice(0, Math.max(0, limit - runningJobs.current.size)).forEach((job) => { void runJob(job); }); }, [active, jobs]);
  useEffect(() => { const subscription = listen<Progress>('download-progress', (event) => { const payload = event.payload; const id = payload.jobId || (runningJobs.current.size === 1 ? Array.from(runningJobs.current)[0] : undefined); setProgress(payload); if (!id) return; queuedProgress.current.set(id, payload); if (progressTimer.current != null) return; progressTimer.current = window.setTimeout(() => { queuedProgress.current.forEach((value, jobId) => updateJob(jobId, { status: value.status === 'processing' ? 'processing' : 'downloading', progress: value.percent ?? null, downloadedBytes: value.downloadedBytes ?? null, totalBytes: value.totalBytes ?? null, completedItems: value.completedItems ?? null, totalItems: value.totalItems ?? null, speed: value.speed ?? null, detail: value.detail })); queuedProgress.current.clear(); progressTimer.current = null; }, 100); }); return () => { subscription.then((unlisten) => unlisten()); if (progressTimer.current != null) window.clearTimeout(progressTimer.current); }; }, [updateJob]);
  useEffect(() => { if (!active) return; const listener = getCurrentWebview().onDragDropEvent((event) => { if (event.payload.type === 'drop') { const dropped = event.payload.paths.filter((path) => /^https?:\/\//i.test(path)); if (dropped.length) setUrlText((current) => parseMediaUrls(`${current}\n${dropped.join('\n')}`).join('\n')); } }); return () => { listener.then((unlisten) => unlisten()); }; }, [active]);
  const cancelJob = async (id: string) => { try { await invoke('cancel_media_download', { jobId: id }); } catch { /* The process may already be done. */ } updateJob(id, { status: 'cancelled', error: t('downloader.cancelled') }); };
  const retryFailedDownloads = () => jobs.filter((job) => ['failed', 'cancelled', 'interrupted'].includes(job.status)).forEach((job) => retryJob(job.id));
  const cancelActiveDownload = async () => { const activeJob = jobs.find((job) => ACTIVE_STATUSES.has(job.status)); if (activeJob) await cancelJob(activeJob.id); };
  useShortcutHandlers('video-downloader', {
    'downloader.analyze': () => { void analyze(); },
    'downloader.downloadSelected': () => addSources(),
    'downloader.downloadAll': () => addSources(true),
    'downloader.retryFailed': retryFailedDownloads,
    'downloader.cancelDownload': () => { void cancelActiveDownload(); },
  }, active);
  const openJob = async (path?: string, reveal = false) => { if (!path || !safeOutput(path)) return; try { if (reveal) await revealItemInDir(path); else await openPath(path); } catch (reason) { setError({ kind: t('downloader.openFileFailed'), message: localizeWorkflowError(reason, t) }); } };
  const toggleItems = (source: Analysis, all: boolean) => source.kind === 'gallery' ? updateAnalysis(source.id, { selectedGallery: all ? source.gallery?.items.map((item) => item.index) || [] : [] }) : updateAnalysis(source.id, { selectedPlaylist: all ? source.metadata?.items?.map((item) => item.index) || [] : [] });
  const quickDownload = async () => {
    if (busy || !urlText.trim()) return;
    const next = await analyze();
    if (!next) return;
    if (await addSources(true, next)) { setUrlText(''); setAnalyses([]); }
  };
  return <main className="flex-1 overflow-y-auto p-4 md:p-6">
    <div className="mx-auto w-full max-w-5xl space-y-4">
      <header><h2 className="flex items-center gap-2 text-base font-semibold"><CloudDownload className="h-4 w-4 text-blue-400" /> {t('nav.download')}</h2>
        <p className="mt-1 text-xs theme-text-muted">{t('workspace.description.downloader')}</p></header>
      <section className="theme-surface-elevated rounded-2xl border p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <input aria-label={t('workspace.links')} value={urlText} onChange={(event) => { setUrlText(event.target.value); setAnalyses([]); }} placeholder={t('downloader.linkPlaceholder')}
            className="app-input h-11 min-w-0 flex-1 rounded-xl px-3 text-sm" onKeyDown={(event) => { if (event.key === 'Enter') void quickDownload(); }} />
          <button type="button" onClick={() => void quickDownload()} disabled={busy || !urlText.trim()} className="app-primary-action flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:opacity-40">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudDownload className="h-4 w-4" />} {t('downloader.download')}
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <div className="min-w-32"><SelectControl label="Format" value={format} options={formatOptions} onChange={setFormat} /></div>
          <button type="button" onClick={() => void chooseDirectory()} className="theme-surface-control flex h-9 max-w-xs items-center gap-2 rounded-lg border px-3 text-xs" title={directory || t('workspace.chooseFolder')}>
            <FolderOpen className="h-4 w-4 shrink-0" /><span className="truncate">{directory?.split(/[\\/]/).filter(Boolean).pop() || t('workspace.chooseFolder')}</span>
          </button>
          <details className="ml-auto text-xs theme-text-muted"><summary className="cursor-pointer py-2">{t('workspace.options')}</summary>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {distributionPolicy.browserCookieImport && <SelectControl label="Browser sign-in" value={authBrowser} options={authBrowserOptions} onChange={setAuthBrowser} />}
              <SelectControl label="Parallel downloads" value={parallel} options={[1, 2, 3, 4].map((value) => ({ value: String(value), label: t('downloader.parallelOption', { count: value }) }))} onChange={setParallel} />
              <SelectControl label="Connections per download" value={connections} options={[1, 2, 4, 8, 16].map((value) => ({ value: String(value), label: t('downloader.connectionsOption', { count: value }) }))} onChange={setConnections} />
              <label className="flex items-center gap-2"><input type="checkbox" checked={includePlaylist} onChange={(event) => setIncludePlaylist(event.target.checked)} />{t('workspace.includePlaylists')}</label>
              <textarea value={urlText} onChange={(event) => { setUrlText(event.target.value); setAnalyses([]); }} placeholder={t('workspace.pasteLinks')} rows={3} className="app-input rounded-lg p-2" />
              <button type="button" onClick={() => void analyze()} disabled={busy || !urlText.trim()} className="theme-surface-control flex items-center gap-2 rounded-lg border px-3 py-2"><Search className="h-4 w-4" />{t('workspace.analyzeLinks')}</button>
              {analyses.some((source) => !source.error) && <SelectControl label="Quality" value={quality} options={qualityOptions} onChange={setQuality} disabled={format === 'mp3' || format === 'm4a'} />}
            </div>
          </details>
        </div>
        {error && <div role="alert" className="mt-3 flex gap-2 rounded-xl border border-red-500/20 p-3 text-xs"><CircleAlert className="h-4 w-4 text-red-400" /><div><p className="text-red-400">{error.kind}</p><p>{error.message}</p></div></div>}
        {analyses.length > 0 && <div className="mt-3 space-y-2">
          {analyses.map((source) => <SourceCard key={source.id} source={source} updateAnalysis={updateAnalysis} toggleItems={toggleItems} />)}
          <button type="button" onClick={() => void addSources()} disabled={busy} className="theme-surface-control flex items-center gap-2 rounded-lg border px-3 py-2 text-xs"><Plus className="h-4 w-4" />{t('workspace.addToQueue')}</button>
        </div>}
      </section>
      <QueuePanel jobs={jobs} progress={progress} onClear={clearCompleted} onCancel={cancelJob} onRetry={retryJob} onRemove={removeJob} onOpen={openJob} />
    </div>
  </main>;
};

const SourceCard = ({ source, updateAnalysis, toggleItems }: { source: Analysis; updateAnalysis: (id: string, patch: Partial<Analysis>) => void; toggleItems: (source: Analysis, all: boolean) => void }) => { const { t } = useTranslation(); const items = source.kind === 'gallery' ? source.gallery?.items || [] : source.metadata?.items || []; return <div className="rounded-xl border p-2.5"><div className="flex min-w-0 items-center gap-2"><Thumbnail src={source.kind === 'gallery' ? source.gallery?.items[0]?.thumbnail : source.metadata?.thumbnail} /><div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{source.kind === 'gallery' ? source.gallery?.title : source.metadata?.title || source.url}</p><p className="truncate text-[10px] theme-text-muted">{source.error ? localizeWorkflowError(source.error.message, t) : source.kind === 'gallery' ? t('downloader.imagesSelectedOf', { selected: source.selectedGallery.length, total: source.gallery?.items.length || 0 }) : `${source.metadata?.source || t('downloader.media')} · ${source.metadata?.mediaKind === 'playlist' ? t('downloader.selectedCount', { count: source.selectedPlaylist.length }) : formatDuration(source.metadata?.duration)}`}</p></div>{source.error ? <CircleAlert className="h-4 w-4 text-red-400" /> : <span className="rounded-md bg-emerald-500/10 px-1.5 py-1 text-[10px] text-emerald-400">{t('downloader.ready')}</span>}</div>{!source.error && ((source.kind === 'video' && source.metadata?.mediaKind === 'playlist') || source.kind === 'gallery') && <ItemPicker items={items} selected={source.kind === 'gallery' ? source.selectedGallery : source.selectedPlaylist} gallery={source.kind === 'gallery'} onToggle={(index, checked) => updateAnalysis(source.id, source.kind === 'gallery' ? { selectedGallery: checked ? [...source.selectedGallery, index] : source.selectedGallery.filter((item) => item !== index) } : { selectedPlaylist: checked ? [...source.selectedPlaylist, index] : source.selectedPlaylist.filter((item) => item !== index) })} onAll={(all) => toggleItems(source, all)} />}</div>; };
const ItemPicker = ({ items, selected, onToggle, onAll, gallery = false }: { items: Array<PlaylistItem | GalleryItem>; selected: number[]; onToggle: (index: number, checked: boolean) => void; onAll: (all: boolean) => void; gallery?: boolean }) => { const { t } = useTranslation(); const [visibleCount, setVisibleCount] = useState(MAX_VISIBLE_ITEMS); return <div className="mt-2 rounded-lg bg-black/10 p-2"><div className="flex items-center gap-2"><span className="text-[10px] theme-text-muted">{t('downloader.selectedOf', { selected: selected.length, total: items.length })}</span><button type="button" onClick={() => onAll(true)} className="ml-auto text-[10px] theme-link">{t('downloader.selectAll')}</button><button type="button" onClick={() => onAll(false)} className="text-[10px] theme-text-muted">{t('downloader.clear')}</button></div><div className="mt-1 max-h-36 space-y-0.5 overflow-auto">{items.slice(0, visibleCount).map((item) => <label key={item.index} className="flex items-center gap-2 rounded-md px-1 py-1 text-[11px] hover:bg-white/5"><input type="checkbox" checked={selected.includes(item.index)} onChange={(event) => onToggle(item.index, event.target.checked)} /><Thumbnail src={gallery ? (item as GalleryItem).thumbnail : (item as PlaylistItem).thumbnail} /><span className="w-6 theme-text-muted">#{item.index}</span><span className="min-w-0 flex-1 truncate">{item.title}</span><span className="theme-text-muted">{'duration' in item ? formatDuration(item.duration) : (item as GalleryItem).extension || t('downloader.imageFallback')}</span></label>)}</div>{items.length > visibleCount && <button type="button" onClick={() => setVisibleCount((count) => Math.min(count + MAX_VISIBLE_ITEMS, items.length))} className="mt-1 text-[10px] theme-link">{t('downloader.showMore')}</button>}</div>; };
const QueuePanel = ({ jobs, progress, onClear, onCancel, onRetry, onRemove, onOpen }: { jobs: MediaDownloadJob[]; progress: Progress | null; onClear: () => void; onCancel: (id: string) => void; onRetry: (id: string) => void; onRemove: (id: string) => void; onOpen: (path?: string, reveal?: boolean) => void }) => { const { t } = useTranslation(); const statusLabel = (status: MediaDownloadJob['status']) => ({ queued: t('downloader.statusQueued'), analyzing: t('downloader.statusAnalyzing'), downloading: t('downloader.statusDownloading'), processing: t('downloader.statusProcessing'), completed: t('downloader.statusCompleted'), failed: t('downloader.statusFailed'), cancelled: t('downloader.statusCancelled'), interrupted: t('downloader.statusInterrupted') })[status] || status; return <section className="theme-surface-elevated min-w-0 rounded-2xl border p-4 shadow-sm"><div className="flex items-start justify-between gap-3"><div><h3 className="text-sm font-medium">{t('downloader.queue')}</h3><p className="mt-1 text-[11px] theme-text-muted">{jobs.length ? `${jobs.filter((job) => job.status === 'completed').length} ${t('common.done')} · ${jobs.filter((job) => ACTIVE_STATUSES.has(job.status)).length} ${t('common.processing').toLowerCase()}` : t('downloader.noDownloads')}</p></div>{jobs.some((job) => job.status === 'completed') && <button type="button" onClick={onClear} className="text-[10px] theme-text-muted hover:text-current">{t('downloader.clearDone')}</button>}</div>{!jobs.length ? <div className="mt-6 rounded-xl border border-dashed p-5 text-center"><p className="text-xs">{t('downloader.noDownloads')}</p><p className="mt-1 text-[11px] theme-text-muted">{t('workspace.noDownloads')}</p></div> : <div className="mt-3 max-h-[calc(100vh-18rem)] space-y-2 overflow-auto pr-1">{jobs.map((job) => { const active = ACTIVE_STATUSES.has(job.status); const bytes = formatBytes(job.downloadedBytes); const total = formatBytes(job.totalBytes); return <article key={job.id} className="rounded-xl border p-2.5"><div className="flex items-start gap-2"><Thumbnail src={job.thumbnail} /><div className="min-w-0 flex-1"><div className="flex items-start gap-2"><p className="min-w-0 flex-1 truncate text-xs font-medium">{job.title}</p><span className={`shrink-0 text-[10px] ${job.status === 'completed' ? 'text-emerald-400' : job.status === 'failed' ? 'text-red-400' : job.status === 'cancelled' ? 'text-amber-400' : 'theme-text-muted'}`}>{statusLabel(job.status)}</span></div><p className="mt-1 truncate text-[10px] theme-text-muted">{job.formatLabel || (job.kind === 'gallery' ? t('downloader.images') : t('downloader.media'))}{job.qualityLabel ? ` · ${job.qualityLabel}` : ''}{job.playlist ? ` · ${t('downloader.itemsCount', { count: job.playlistItems?.split(',').length || 0 })}` : job.kind === 'gallery' ? ` · ${t('downloader.imagesCount', { count: job.selectedIndices?.length || 0 })}` : ''}</p></div></div>{active && <><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/15"><div className="h-full rounded-full bg-blue-500 transition-[width] duration-200" style={{ width: `${Math.max(2, job.progress ?? 0)}%` }} /></div><div className="mt-1 flex gap-2 text-[10px] theme-text-muted"><span>{job.progress != null ? `${job.progress.toFixed(0)}%` : t('downloader.working')}</span><span className="min-w-0 flex-1 truncate">{job.detail || (progress?.jobId === job.id ? progress.detail : '')}</span>{job.speed && <span>{job.speed}</span>}{bytes && <span>{bytes}{total ? ` / ${total}` : ''}</span>}</div></>}{job.error && <p className="mt-2 rounded-md bg-red-500/5 px-2 py-1 text-[10px] text-red-300">{localizeWorkflowError(job.error, t)}</p>}<div className="mt-2 flex flex-wrap items-center gap-1">{job.status === 'completed' && <><button type="button" onClick={() => onOpen(job.outputPath)} className="theme-surface-control rounded-md border px-2 py-1 text-[10px]">{t('downloader.openFile')}</button><button type="button" onClick={() => onOpen(job.outputPath, true)} className="theme-surface-control rounded-md border px-2 py-1 text-[10px]">{t('downloader.showFolder')}</button></>}{active && <button type="button" onClick={() => onCancel(job.id)} className="theme-surface-control rounded-md border px-2 py-1 text-[10px]">{t('common.cancel')}</button>}{['failed', 'cancelled', 'interrupted'].includes(job.status) && <button type="button" onClick={() => onRetry(job.id)} className="theme-surface-control rounded-md border px-2 py-1 text-[10px]">{t('downloader.retry')}</button>}<button type="button" onClick={() => onRemove(job.id)} className="ml-auto theme-text-muted px-1 py-1 text-[10px]">{t('downloader.remove')}</button></div></article>; })}</div>}</section>; };
