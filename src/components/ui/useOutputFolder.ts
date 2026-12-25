import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { useSettingsStore } from '../../stores/settingsStore';

export const useOutputFolder = (workspace: string) => {
  const defaultFolder = useSettingsStore((state) => state.defaultOutputDirectory);
  const defaultEnabled = useSettingsStore((state) => state.useDefaultOutputDirectory);
  const key = `nd-mediaflow-output-folder-${workspace}`;
  const [selection, setSelection] = useState<string | null>(() => {
    try { return localStorage.getItem(key) || (workspace === 'downloader' ? localStorage.getItem('nd-media-download-directory') : null); } catch { return null; }
  });
  useEffect(() => {
    try { if (selection) localStorage.setItem(key, selection); else localStorage.removeItem(key); } catch { /* Persistence is best effort. */ }
  }, [key, selection]);
  const folder = selection || (defaultEnabled ? defaultFolder : null);
  const requireFolder = async () => {
    if (!folder) throw new Error('Choose an output folder before starting.');
    await invoke('validate_export_folder', { directory: folder });
    return folder;
  };
  return { folder, selection, setSelection, requireFolder };
};
