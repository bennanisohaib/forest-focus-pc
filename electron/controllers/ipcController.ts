import { app, type BrowserWindow, dialog, ipcMain, Notification, shell } from 'electron';
import * as fs from 'fs';
import { z } from 'zod';
import { stateStore } from '../models/stateStore';
import {
  allowlistSchema,
  notifyPayloadSchema,
  storedStateSchema,
  trayStatusSchema,
  type StoredState,
} from '../models/schemas';
import { windowWatcher } from '../services/windowWatcher';
import { logger } from '../services/logger';
import { trayController } from './trayController';

interface IpcCallbacks {
  getWindow: () => BrowserWindow | null;
  startDeepFocus: (allowlist: string[]) => void;
  stopDeepFocus: () => void;
  onQuit: () => void;
}

export function showOsNotification(title: string, body: string): void {
  const state = stateStore.load();
  if (!state.settings.notifications || !Notification.isSupported()) return;
  new Notification({ title, body, silent: !state.settings.soundEffects }).show();
}

export function registerIpcHandlers(callbacks: IpcCallbacks): void {
  ipcMain.handle('forest:load-state', () => stateStore.load());

  ipcMain.handle('forest:save-state', (_e, rawState: unknown) => {
    const parsed = storedStateSchema.safeParse(rawState);
    if (!parsed.success) {
      logger.warn('Rejected invalid save-state payload', { issues: parsed.error.issues.length });
      return false;
    }
    stateStore.save(parsed.data);
    if (process.platform === 'win32') {
      app.setLoginItemSettings({ openAtLogin: parsed.data.settings.launchAtStartup });
    }
    return true;
  });

  ipcMain.handle('forest:reset-state', () => stateStore.reset());

  ipcMain.handle('forest:list-running-apps', () => windowWatcher.listRunningApps());

  ipcMain.handle('forest:start-watcher', (_e, rawAllowlist: unknown) => {
    const parsed = allowlistSchema.safeParse(rawAllowlist);
    if (!parsed.success) return false;
    callbacks.startDeepFocus(parsed.data);
    return true;
  });

  ipcMain.handle('forest:stop-watcher', () => {
    callbacks.stopDeepFocus();
    return true;
  });

  ipcMain.handle('forest:notify', (_e, rawPayload: unknown) => {
    const parsed = notifyPayloadSchema.safeParse(rawPayload);
    if (!parsed.success) return false;
    showOsNotification(parsed.data.title, parsed.data.body);
    return true;
  });

  ipcMain.handle('forest:update-tray', (_e, rawStatus: unknown) => {
    const parsed = trayStatusSchema.safeParse(rawStatus);
    if (!parsed.success) return false;
    trayController.updateStatus(parsed.data, callbacks.getWindow, callbacks.onQuit);
    return true;
  });

  ipcMain.handle('forest:focus-window', () => {
    const win = callbacks.getWindow();
    win?.show();
    win?.focus();
    return true;
  });

  ipcMain.handle('forest:health', () => ({
    status: 'ok',
    uptimeSec: Math.round(process.uptime()),
    memoryMb: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    store: stateStore.getHealth(),
    watcher: windowWatcher.getStatus(),
  }));

  const repoSchema = z.string().regex(/^[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$/);
  const compareSemver = (a: string, b: string): number => {
    const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
    const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
    for (let i = 0; i < 3; i++) {
      if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
    }
    return 0;
  };

  ipcMain.handle('forest:check-updates', async (_e, rawRepo: unknown) => {
    const parsed = repoSchema.safeParse(rawRepo);
    const currentVersion = app.getVersion();
    if (!parsed.success) {
      return { status: 'error', currentVersion, message: 'Enter repo as owner/repo (e.g. username/forest-focus-pc).' };
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(`https://api.github.com/repos/${parsed.data}/releases/latest`, {
        signal: ctrl.signal,
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'ForestFocusPC' },
      });
      if (!res.ok) {
        return {
          status: 'error',
          currentVersion,
          message: res.status === 404 ? 'No published releases found yet (or private repo).' : `GitHub returned HTTP ${res.status}.`,
        };
      }
      const data = (await res.json()) as { tag_name?: string; html_url?: string; body?: string };
      const latestVersion = (data.tag_name ?? '').replace(/^v/i, '');
      const url = data.html_url && data.html_url.startsWith('https://github.com/') ? data.html_url : '';
      if (!latestVersion) {
        return { status: 'up_to_date', currentVersion, latestVersion: currentVersion, url };
      }
      const hasUpdate = compareSemver(latestVersion, currentVersion) > 0;
      return {
        status: hasUpdate ? 'update_available' : 'up_to_date',
        currentVersion,
        latestVersion,
        url,
        notes: typeof data.body === 'string' ? data.body.slice(0, 400) : '',
      };
    } catch {
      return { status: 'offline', currentVersion, message: 'Could not reach GitHub. App continues working offline.' };
    } finally {
      clearTimeout(timer);
    }
  });

  ipcMain.handle('forest:open-release', async (_e, rawUrl: unknown) => {
    if (typeof rawUrl !== 'string' || !rawUrl.startsWith('https://github.com/')) return false;
    await shell.openExternal(rawUrl);
    return true;
  });

  ipcMain.handle('forest:export-backup', async (_e, rawState: unknown) => {
    const win = callbacks.getWindow();
    const parsed = storedStateSchema.safeParse(rawState);
    if (!win || !parsed.success) return false;
    const result = await dialog.showSaveDialog(win, {
      title: 'Export Forest Backup',
      defaultPath: `forest-backup-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: 'JSON Backup', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return false;
    fs.writeFileSync(result.filePath, JSON.stringify(parsed.data, null, 2), 'utf-8');
    return true;
  });

  ipcMain.handle('forest:import-backup', async (): Promise<StoredState | null> => {
    const win = callbacks.getWindow();
    if (!win) return null;
    const result = await dialog.showOpenDialog(win, {
      title: 'Import Forest Backup',
      filters: [{ name: 'JSON Backup', extensions: ['json'] }],
      properties: ['openFile'],
    });
    if (result.canceled || result.filePaths.length === 0) return null;
    try {
      const stat = fs.statSync(result.filePaths[0]);
      if (stat.size > 15 * 1024 * 1024) {
        logger.warn('Rejected oversized backup import');
        return null;
      }
      const raw = fs.readFileSync(result.filePaths[0], 'utf-8');
      const parsed = storedStateSchema.safeParse(JSON.parse(raw));
      if (!parsed.success) {
        logger.warn('Rejected invalid backup JSON schema');
        return null;
      }
      stateStore.save(parsed.data);
      await stateStore.flush();
      return parsed.data;
    } catch (err) {
      logger.error('Backup import failed', {
        error: err instanceof Error ? err.message : 'unknown',
      });
      return null;
    }
  });
}
