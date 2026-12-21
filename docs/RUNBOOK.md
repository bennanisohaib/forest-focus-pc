# Operational Runbook

## Local Data Location
Windows: `%APPDATA%\forest-pc\forest-data-v3.json`  
Rolling backup: `%APPDATA%\forest-pc\forest-data-v3.json.bak`

## Recovery from Corrupt State
1. Close Forest completely via the tray menu (`Quit`).
2. Inspect `%APPDATA%\forest-pc\` for `forest-data-v3.json.corrupt-*.json` and `forest-data-v3.json.bak`.
3. Copy the latest valid `.bak` file over `forest-data-v3.json` (or restore from a manually exported JSON backup).
4. Relaunch Forest.

## Feature Kill Switch
To disable OS active-window polling without changing code:
```powershell
$env:FOREST_ENABLE_SCREEN_TRACKING="false"
.\Forest-PC-Portable-3.0.0.exe
```

## Diagnostics
In Electron dev/console, `await window.forestAPI.health()` returns process uptime, RSS memory, store write state, and watcher restart count with no sensitive user data.
