# Forest Focus PC

An offline desktop focus timer for **Windows and Linux** inspired by Forest, built with Electron, React, and TypeScript. There is no web version — all focus sessions, screen-time logs, habits, tasks, and achievements live locally inside Electron.

## Core Features

- **Focus Timer:** Countdown (5–120m) and Stopwatch modes, Pomodoro presets (`15/3`, `25/5`, `50/10`), optional pause (lockable with Strict Mode), and break auto-focus.
- **Deep Focus & Time Guard:** Active Windows foreground monitoring against a configurable app allowlist with grace-period warnings, plus recurring Time Guard schedules outside focus sessions.
- **Screen Time & Chronological Activity Log:** Tracks active Windows apps and parsed browser tab titles (Chrome, Edge, Firefox, Brave), pauses automatically when idle (> 2 min), displays a 24-hour color-coded timeline, supports custom regex category rules, and exports formula-safe CSV.
- **Living Forest Diorama:** 12 layered SVG tree species across growth stages and withered records, 5 land styles, and woodland wildlife visitors unlocked by milestones.
- **Tasks, Habits, Journal & 50 Achievements:** Prioritized task list linked directly to timer sessions, weekly habit tracking with check-in streaks, searchable session notes, and 50 achievements across 11 categories.
- **Dual Theme & i18n/RTL:** Dark emerald and classic light sage themes; English, French, and Arabic (RTL) interface.
- **Offline Audio:** Synthesized Web Audio soundscapes (Rain, Forest Wind, Cafe, Meadow) with no external audio files.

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

## Install & Package

For complete step-by-step instructions covering **Windows Setup Wizard**, **Linux (`AppImage` / `.deb`)**, and **running from an IDE**, see [`INSTALL_AND_RUN_GUIDE.txt`](INSTALL_AND_RUN_GUIDE.txt).

```bash
# Run locally in Electron
npm ci
npm run build
npm start

# Build Windows Setup Wizard (custom install path + all DLLs) & Portable .exe
npm run dist

# Build Linux AppImage & .deb (run on Linux or WSL)
npm run dist:linux
```

## Verification Scripts

| Command | Purpose |
| --- | --- |
| `npm run lint` | ESLint across `src/` and `electron/` |
| `npm run typecheck` | Strict `tsc --noEmit` for renderer and main |
| `npm test` | Vitest unit and schema boundary tests |
| `npm run build` | Typecheck, Vite bundle, and Electron compilation |
| `npm run format` | Format source files with Prettier |

## Environment Variables

No secrets are required for offline operation. Copy `.env.example` to `.env` if overriding defaults:

| Variable | Default | Description |
| --- | --- | --- |
| `FOREST_LOG_LEVEL` | `info` | `debug`, `info`, `warn`, or `error` |
| `FOREST_ENABLE_SCREEN_TRACKING` | `true` | Kill switch for OS screen-time polling |
| `FOREST_SYNC_API_URL` | _(empty)_ | Reserved for optional future sync adapter |
| `FOREST_SYNC_API_KEY` | _(empty)_ | Reserved for optional future sync adapter |

## Tradeoffs & Known Limitations

- **Windows-only active-window tracking:** `windowWatcher.ts` uses Win32 P/Invoke via a persistent PowerShell helper so there are zero native C++ addons to compile. On macOS/Linux the timer and offline features still work, while foreground polling returns `null`.
- **Browser URL granularity:** Without installing a browser extension, tab tracking reads window titles rather than raw URLs. This keeps installation to a single portable executable.
- **Unsigned portable binary:** `electron-builder` builds an unsigned `.exe` locally (`signAndEditExecutable: false`), so Windows SmartScreen may show a warning on first run on other machines.
- **Local JSON persistence:** Atomic writes with rolling `.bak` snapshots work reliably for single-user desktop scale, though very large multi-year histories would eventually benefit from SQLite.

## License

Private repository — license to be chosen before public release.
