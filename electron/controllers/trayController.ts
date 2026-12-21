import { app, type BrowserWindow, Menu, nativeImage, Tray } from 'electron';
import * as fs from 'fs';
import * as path from 'path';

export function createAppIcon(): Electron.NativeImage {
  const candidates = [
    path.join(__dirname, '../../build/icon.png'),
    path.join(process.resourcesPath ?? '', 'icon.png'),
  ];
  for (const file of candidates) {
    if (file && fs.existsSync(file)) {
      const img = nativeImage.createFromPath(file);
      if (!img.isEmpty()) return img;
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="15" fill="#0d3327" stroke="#51a387" stroke-width="2"/>
    <path d="M16 5 L24 18 H19 L22 23 H10 L13 18 H8 Z" fill="#69dbb2"/>
    <rect x="14.5" y="23" width="3" height="4" rx="1" fill="#f2cc5a"/>
  </svg>`;
  return nativeImage.createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
}

export class TrayController {
  private tray: Tray | null = null;

  init(getWindow: () => BrowserWindow | null, onQuit: () => void): void {
    this.tray = new Tray(createAppIcon());
    this.updateStatus('Ready to plant', getWindow, onQuit);
    this.tray.on('click', () => {
      const win = getWindow();
      if (!win) return;
      if (win.isVisible()) win.focus();
      else win.show();
    });
  }

  updateStatus(statusText: string, getWindow: () => BrowserWindow | null, onQuit: () => void): void {
    if (!this.tray) return;
    this.tray.setToolTip(`Forest — ${statusText}`);
    this.tray.setContextMenu(
      Menu.buildFromTemplate([
        { label: `Forest • ${statusText}`, enabled: false },
        { type: 'separator' },
        {
          label: 'Show Forest',
          click: () => {
            const win = getWindow();
            win?.show();
            win?.focus();
          },
        },
        {
          label: 'Quit',
          click: () => {
            onQuit();
            app.quit();
          },
        },
      ]),
    );
  }

  dispose(): void {
    this.tray?.destroy();
    this.tray = null;
  }
}

export const trayController = new TrayController();
