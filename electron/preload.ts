import { contextBridge, ipcRenderer } from 'electron';
import type { StoredState } from './models/schemas';

contextBridge.exposeInMainWorld('forestAPI', {
  loadState: (): Promise<StoredState> => ipcRenderer.invoke('forest:load-state'),
  saveState: (state: StoredState): Promise<boolean> => ipcRenderer.invoke('forest:save-state', state),
  resetState: (): Promise<StoredState> => ipcRenderer.invoke('forest:reset-state'),
  listRunningApps: (): Promise<Array<{ processName: string; windowTitle: string }>> =>
    ipcRenderer.invoke('forest:list-running-apps'),
  startWatcher: (allowlist: string[]): Promise<boolean> => ipcRenderer.invoke('forest:start-watcher', allowlist),
  stopWatcher: (): Promise<boolean> => ipcRenderer.invoke('forest:stop-watcher'),
  notify: (title: string, body: string): Promise<boolean> => ipcRenderer.invoke('forest:notify', { title, body }),
  updateTray: (statusText: string): Promise<boolean> => ipcRenderer.invoke('forest:update-tray', statusText),
  focusWindow: (): Promise<boolean> => ipcRenderer.invoke('forest:focus-window'),
  health: () => ipcRenderer.invoke('forest:health'),
  checkUpdates: (repo: string) => ipcRenderer.invoke('forest:check-updates', repo),
  openRelease: (url: string): Promise<boolean> => ipcRenderer.invoke('forest:open-release', url),
  exportBackup: (state: StoredState): Promise<boolean> => ipcRenderer.invoke('forest:export-backup', state),
  importBackup: (): Promise<StoredState | null> => ipcRenderer.invoke('forest:import-backup'),
  onActiveWindow: (
    callback: (info: { processName: string; windowTitle: string; allowed: boolean }) => void,
  ): (() => void) => {
    const handler = (
      _e: Electron.IpcRendererEvent,
      info: { processName: string; windowTitle: string; allowed: boolean },
    ) => callback(info);
    ipcRenderer.on('forest:active-window', handler);
    return () => ipcRenderer.removeListener('forest:active-window', handler);
  },
  onTimeGuardAlert: (
    callback: (info: { ruleName: string; processName: string; windowTitle: string }) => void,
  ): (() => void) => {
    const handler = (
      _e: Electron.IpcRendererEvent,
      info: { ruleName: string; processName: string; windowTitle: string },
    ) => callback(info);
    ipcRenderer.on('forest:time-guard-alert', handler);
    return () => ipcRenderer.removeListener('forest:time-guard-alert', handler);
  },
  onScreenTimeTick: (
    callback: (info: { processName: string; windowTitle: string; seconds: number; date: string }) => void,
  ): (() => void) => {
    const handler = (
      _e: Electron.IpcRendererEvent,
      info: { processName: string; windowTitle: string; seconds: number; date: string },
    ) => callback(info);
    ipcRenderer.on('forest:screen-time-tick', handler);
    return () => ipcRenderer.removeListener('forest:screen-time-tick', handler);
  },
});
