# IPC Contract Reference

All renderer-to-main calls pass through `window.forestAPI` (`electron/preload.ts`) under `contextIsolation: true` and `sandbox: true`.

| Channel | Input Schema | Returns |
| --- | --- | --- |
| `forest:load-state` | none | `StoredState` |
| `forest:save-state` | `storedStateSchema` (Zod) | `boolean` |
| `forest:reset-state` | none | `StoredState` |
| `forest:list-running-apps` | none | `RunningAppInfo[]` |
| `forest:start-watcher` | `allowlistSchema` | `boolean` |
| `forest:stop-watcher` | none | `boolean` |
| `forest:notify` | `notifyPayloadSchema` | `boolean` |
| `forest:update-tray` | `trayStatusSchema` | `boolean` |
| `forest:focus-window` | none | `boolean` |
| `forest:health` | none | `HealthStatus` |
| `forest:export-backup` | `storedStateSchema` | `boolean` |
| `forest:import-backup` | none (OS dialog, <= 15 MB, Zod) | `StoredState \| null` |

## Main -> Renderer Events
- `forest:active-window`: `{ processName, windowTitle, allowed }`
- `forest:screen-time-tick`: `{ processName, windowTitle, seconds, date }`
- `forest:time-guard-alert`: `{ ruleName, processName, windowTitle }`
