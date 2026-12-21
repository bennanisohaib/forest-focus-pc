import { app, BrowserWindow, powerMonitor, session } from 'electron';
import * as path from 'path';
import { loadEnv } from './config/env';
import { stateStore } from './models/stateStore';
import { windowWatcher } from './services/windowWatcher';
import { logger } from './services/logger';
import { createAppIcon, trayController } from './controllers/trayController';
import { registerIpcHandlers, showOsNotification } from './controllers/ipcController';

let mainWindow: BrowserWindow | null = null;
let isQuitting = false;
let focusPollTimer: NodeJS.Timeout | null = null;
let screenTimeTimer: NodeJS.Timeout | null = null;
let timeGuardTimer: NodeJS.Timeout | null = null;
let lastGuardNotifyAt = 0;

const SYSTEM_SAFE_PROCESSES = new Set([
  'forest',
  'forest focus pc',
  'forest-pc-portable-3.0.0',
  'electron',
  'explorer',
  'shellexperiencehost',
  'searchhost',
  'startmenuexperiencehost',
  'lockapp',
  'applicationframehost',
  'textinputhost',
  'dwm',
]);

function applyContentSecurityPolicy(isDev: boolean): void {
  const csp = isDev
    ? "default-src 'self' http://localhost:5173 ws://localhost:5173; script-src 'self' 'unsafe-inline' http://localhost:5173; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:;"
    : "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'self'; frame-ancestors 'none';";

  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [csp],
        'X-Content-Type-Options': ['nosniff'],
      },
    });
  });
}

function createWindow(devUrl?: string): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 360,
    minHeight: 540,
    backgroundColor: '#051a13',
    title: 'Forest Focus PC v3.0',
    autoHideMenuBar: true,
    icon: createAppIcon(),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const allowed = devUrl ? url.startsWith(devUrl) : url.startsWith('file://');
    if (!allowed) event.preventDefault();
  });

  if (devUrl) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('close', (event) => {
    const state = stateStore.load();
    if (!isQuitting && state.settings.minimizeToTray) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function isWithinTimeRange(startHHMM: string, endHHMM: string, now: Date): boolean {
  const [sh, sm] = startHHMM.split(':').map(Number);
  const [eh, em] = endHHMM.split(':').map(Number);
  const cur = now.getHours() * 60 + now.getMinutes();
  const start = sh * 60 + sm;
  const end = eh * 60 + em;
  return start <= end ? cur >= start && cur <= end : cur >= start || cur <= end;
}

function utcDateKey(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function startScreenTimeLoop(enabledByEnv: boolean): void {
  if (!enabledByEnv) return;
  if (screenTimeTimer) clearInterval(screenTimeTimer);
  screenTimeTimer = setInterval(async () => {
    const state = stateStore.load();
    if (!state.settings.screenTimeEnabled) return;
    if (powerMonitor.getSystemIdleTime() > 120) return;
    const win = await windowWatcher.getActiveWindow();
    if (!win) return;
    mainWindow?.webContents.send('forest:screen-time-tick', {
      processName: win.processName,
      windowTitle: win.windowTitle || win.processName,
      seconds: 5,
      date: utcDateKey(),
    });
  }, 5000);
}

function startTimeGuardLoop(): void {
  if (timeGuardTimer) clearInterval(timeGuardTimer);
  timeGuardTimer = setInterval(async () => {
    if (focusPollTimer) return;
    const state = stateStore.load();
    const activeRules = state.timeGuardRules.filter((r) => r.enabled);
    if (activeRules.length === 0) return;

    const now = new Date();
    const day = now.getDay();
    const matching = activeRules.filter(
      (r) => r.days.includes(day) && isWithinTimeRange(r.startTime, r.endTime, now),
    );
    if (matching.length === 0) return;

    const win = await windowWatcher.getActiveWindow();
    if (!win) return;
    const proc = win.processName.toLowerCase();
    for (const rule of matching) {
      if (rule.blockedApps.some((b) => proc === b.toLowerCase())) {
        if (Date.now() - lastGuardNotifyAt > 60_000) {
          lastGuardNotifyAt = Date.now();
          showOsNotification(
            `Time Guard: ${rule.name}`,
            `${win.processName} is guarded right now. Return to what matters.`,
          );
          mainWindow?.webContents.send('forest:time-guard-alert', {
            ruleName: rule.name,
            processName: win.processName,
            windowTitle: win.windowTitle,
          });
        }
        break;
      }
    }
  }, 15_000);
}

function startDeepFocusWatcher(allowlist: string[]): void {
  stopDeepFocusWatcher();
  const normalized = new Set(allowlist.map((a) => a.toLowerCase().trim()).filter(Boolean));
  focusPollTimer = setInterval(async () => {
    const win = await windowWatcher.getActiveWindow();
    if (!win) return;
    const proc = win.processName.toLowerCase();
    mainWindow?.webContents.send('forest:active-window', {
      processName: win.processName,
      windowTitle: win.windowTitle,
      allowed: SYSTEM_SAFE_PROCESSES.has(proc) || normalized.has(proc),
    });
  }, 2000);
}

function stopDeepFocusWatcher(): void {
  if (focusPollTimer) {
    clearInterval(focusPollTimer);
    focusPollTimer = null;
  }
}

async function shutdown(): Promise<void> {
  isQuitting = true;
  stopDeepFocusWatcher();
  if (screenTimeTimer) clearInterval(screenTimeTimer);
  if (timeGuardTimer) clearInterval(timeGuardTimer);
  windowWatcher.dispose();
  trayController.dispose();
  await stateStore.flush();
}

const env = loadEnv();
logger.setLevel(env.FOREST_LOG_LEVEL);
app.setAppUserModelId('com.forestfocus.pc.v3');
// Separate userData folder prevents stuck legacy v1.0 portable processes from hijacking the single-instance lock.
if (!process.argv.some((a) => a.startsWith('--user-data-dir='))) {
  app.setPath('userData', path.join(app.getPath('appData'), 'forest-focus-pc'));
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(() => {
    applyContentSecurityPolicy(Boolean(env.VITE_DEV_SERVER_URL));
    createWindow(env.VITE_DEV_SERVER_URL);
    trayController.init(
      () => mainWindow,
      () => {
        isQuitting = true;
      },
    );
    registerIpcHandlers({
      getWindow: () => mainWindow,
      startDeepFocus: startDeepFocusWatcher,
      stopDeepFocus: stopDeepFocusWatcher,
      onQuit: () => {
        isQuitting = true;
      },
    });
    startTimeGuardLoop();
    startScreenTimeLoop(env.FOREST_ENABLE_SCREEN_TRACKING);
    logger.info('Forest main process ready', { screenTracking: env.FOREST_ENABLE_SCREEN_TRACKING });
  });

  app.on('before-quit', () => {
    void shutdown();
  });

  process.on('SIGTERM', () => {
    void shutdown().finally(() => app.quit());
  });
  process.on('SIGINT', () => {
    void shutdown().finally(() => app.quit());
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
