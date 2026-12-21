<p align="center">
  <img src="build/icon.png" alt="Forest Focus PC icon" width="96" height="96" />
</p>

<h1 align="center">Forest Focus PC</h1>

<p align="center">
  Offline focus timer, screen-time timeline tracker, habits, tasks, and achievements for <strong>Windows</strong> and <strong>Linux</strong>.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-3.0.0-51a387?style=flat-square" alt="Version 3.0.0" />
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20Linux-1e5f4a?style=flat-square" alt="Windows and Linux" />
  <img src="https://img.shields.io/badge/mode-100%25%20offline-0d3327?style=flat-square" alt="100% offline" />
  <img src="https://img.shields.io/badge/i18n-EN%20%7C%20FR%20%7C%20AR%20(RTL)-f2cc5a?style=flat-square" alt="EN FR AR RTL" />
</p>

---

## Screenshots

### Plant Timer
![Forest Focus PC — Plant Timer](docs/screenshots/plant-timer.png)

### Screen Time & 24-Hour Timeline
![Forest Focus PC — Screen Time and Timeline](docs/screenshots/screen-time.png)

| Focus Tasks | Daily Habits |
| --- | --- |
| ![Focus Tasks](docs/screenshots/tasks.png) | ![Daily Habits](docs/screenshots/habits.png) |

### Achievements (50 Badges)
![Forest Focus PC — Achievements](docs/screenshots/achievements.png)

---

## Features

- **Focus Timer:** Countdown (5–120 min) and Stopwatch modes, Pomodoro presets (`15/3`, `25/5`, `50/10`), optional pause (lockable via Strict Mode), rest break timer, and auto-focus after breaks.
- **Deep Focus & Time Guard:** Monitors the active foreground application against a configurable app allowlist with grace-period warnings, plus recurring scheduled blocks outside focus sessions.
- **Screen Time & Chronological Activity Log:** Tracks time per application and parsed browser tab title (Chrome, Edge, Firefox, Brave), pauses automatically when idle (> 2 min), renders a 24-hour color-coded timeline, supports custom regex category rules, and exports formula-safe CSV (`CWE-1236`).
- **Living Forest Diorama:** 12 layered SVG tree species across growth stages and withered records, 5 land styles, and woodland wildlife unlocked by milestones.
- **Tasks, Habits & Journal:** Prioritized tasks linked directly to timer sessions, weekly habit tracking with check-in streaks, and a searchable reflection journal.
- **50 Achievements & Challenges:** 50 badges across 11 categories (`Bronze` through `Legendary`), plus daily and monthly missions with coin rewards.
- **Offline Audio & Mindful Space:** Synthesized Web Audio soundscapes (Rain, Forest Wind, Cafe, Meadow) and guided breathing patterns (`Box 4-4-4-4`, `4-7-8`, `5-5`) with zero external audio downloads.
- **Dual Theme & Localization:** Dark emerald and classic light sage themes, with English, French, and Arabic (RTL) support across every view.
- **Manual GitHub Update Checker:** Check for newer releases inside Settings without forcing any background internet traffic.

---

## Installation

### Windows (Recommended — Full Setup Wizard)
1. Download `Forest-Setup-3.0.0.exe` from the [Releases](../../releases) page (or build it via `npm run dist`).
2. Run the installer. If Windows SmartScreen appears on an unsigned local build, select **More info → Run anyway**.
3. Choose the installer language (**English**, **French**, or **Arabic**).
4. If an older version is detected, confirm whether to remove the old version and install `3.0.0`.
5. Pick your preferred installation folder (**Browse...**).
6. Choose your options on the custom options page:
   - Create a Desktop shortcut (displays the pine tree icon)
   - Keep existing data and create a pre-upgrade backup in `%APPDATA%\forest-focus-pc\backups\pre-v3.0.0\`
7. Click **Install**, then **Finish** to launch Forest Focus PC.

All required Electron/Chromium DLLs, locales, bundled `Rubik` fonts, and application resources are packed inside the installer — no Node.js or internet connection is needed.

**Alternative (No-Install Portable):** Run `Forest-PC-Portable-3.0.0.exe` directly.

### Linux
Build the Linux packages on Linux or WSL:
```bash
npm ci
npm run dist:linux
```

- **AppImage:**
  ```bash
  chmod +x release/Forest-Linux-3.0.0.AppImage
  ./release/Forest-Linux-3.0.0.AppImage
  ```
- **Debian / Ubuntu (`.deb`):**
  ```bash
  sudo apt install ./release/Forest-Linux-3.0.0.deb
  forest-pc
  ```
- **Optional on X11** (for active-window & Deep Focus tracking):
  ```bash
  sudo apt install xdotool
  ```

---

## Run from an IDE (Development)

**Prerequisites:** Node.js 22+ (see `.nvmrc`) and npm 10+.

```bash
git clone https://github.com/<your-username>/forest-focus-pc.git
cd forest-focus-pc
npm ci
npm run build
npm start
```

> **Windows PowerShell tip:** If your IDE terminal sets `ELECTRON_RUN_AS_NODE=1`, clear it before launching:
> ```powershell
> Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
> npm start
> ```

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run lint` | Run ESLint across `src/` and `electron/` |
| `npm run typecheck` | Run strict `tsc --noEmit` for renderer and main |
| `npm test` | Run Vitest unit, security, and schema tests |
| `npm run build` | Typecheck, bundle renderer, and compile Electron main |
| `npm run dist` | Build Windows Setup Wizard (`NSIS`) and portable `.exe` |
| `npm run dist:setup` | Build Windows Setup Wizard (`NSIS`) only |
| `npm run dist:linux` | Build Linux `AppImage` and `.deb` (run on Linux/WSL) |
| `npm run format` | Format source files with Prettier |

---

## Architecture (MVC + Service Layer)

```mermaid
flowchart LR
  subgraph Main["Electron Main Process"]
    C1["controllers/ipcController.ts\ncontrollers/trayController.ts"]
    S1["services/windowWatcher.ts\nservices/logger.ts"]
    M1["models/stateStore.ts\nmodels/schemas.ts"]
    E1["config/env.ts"]
  end

  subgraph Preload["Sandboxed Preload"]
    P1["contextBridge\nwindow.forestAPI"]
  end

  subgraph Renderer["React + TypeScript Renderer"]
    V1["components/views/*\ncomponents/common/*"]
    CT1["store/useForestStore.ts"]
    SV1["services/screenTimeService.ts\nservices/achievementService.ts\nservices/exportService.ts\nservices/i18n.ts"]
    MD1["models/forestRepository.ts\ndata/catalog.ts\ndata/achievements.ts"]
  end

  V1 --> CT1 --> SV1 --> MD1
  MD1 <--> P1 <--> C1
  C1 --> S1
  C1 --> M1
  E1 --> C1
```

## Security & Resilience

- Electron renderer runs with `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`.
- Strict offline `Content-Security-Policy` blocks remote requests and unexpected navigation.
- Runtime `zod` validation guards every IPC message and imported JSON backup.
- State store caches data in memory, rotates a rolling `.bak` snapshot, preserves corrupted files instead of silently resetting them, and coalesces async atomic writes.
- CSV exports neutralize formula injection (`CWE-1236`), and user regex category rules are checked against catastrophic backtracking (ReDoS).

## Local Data Locations

- **Windows:** `%APPDATA%\forest-focus-pc\forest-data-v3.json`
- **Linux:** `~/.config/forest-focus-pc/forest-data-v3.json`

## Environment Variables

No secrets are required for offline operation. See [`.env.example`](.env.example):

| Variable | Default | Description |
| --- | --- | --- |
| `FOREST_LOG_LEVEL` | `info` | `debug`, `info`, `warn`, or `error` |
| `FOREST_ENABLE_SCREEN_TRACKING` | `true` | Kill switch for OS active-window polling |
| `FOREST_SYNC_API_URL` | _(empty)_ | Reserved for optional future sync adapter |
| `FOREST_SYNC_API_KEY` | _(empty)_ | Reserved for optional future sync adapter |

## Tradeoffs & Known Limitations

- **Browser tab titles instead of raw URLs:** Reading window titles avoids requiring a separate browser extension and keeps distribution to a single desktop app.
- **Wayland tracking on Linux:** Active-window polling uses `xdotool` on X11; Wayland sessions without X11 fallback still support all timer, habit, task, and forest features.
- **Unsigned local Windows builds:** Local builds skip code signing, so Windows SmartScreen may prompt on first run.
- **JSON storage:** Works well for single-user desktop history with `.bak` recovery; very large multi-year archives would eventually benefit from SQLite behind `ForestRepository`.

## Documentation

- [Contributing Guide](CONTRIBUTING.md)
- [Security Policy](SECURITY.md)
- [Changelog](CHANGELOG.md)
- [Operational Runbook](docs/RUNBOOK.md)
- [IPC Contract](docs/ipc-contract.md)
- Architecture Decision Records: [ADR 001](docs/adr/001-local-first-json-store.md), [ADR 002](docs/adr/002-persistent-win32-helper.md), [ADR 003](docs/adr/003-offline-web-audio.md)

## License

Private repository — license to be selected prior to public release.
