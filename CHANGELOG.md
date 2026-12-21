# Changelog

## 3.0.0 — 2026-12-21
- Refactored codebase into clean MVC + Service Layer across `electron/` and `src/`.
- Added Electron sandboxing (`sandbox: true`), strict offline CSP, navigation lock, and Zod validation on all IPC handlers and backup imports.
- Replaced per-tick PowerShell spawning with a single persistent Win32 helper and dynamic title buffer (up to 512 chars).
- Added in-memory state cache, rolling `.bak` backup, fail-closed corrupt-file recovery, and async debounced writes.
- Added ActivityWatch-style 24-hour visual timeline, AFK idle detection, custom ReDoS-safe regex category rules, Habits, Tasks (with `completedPomodoros` tracking), Woodland Wildlife, Smart Insights, and 50 achievements.
- Added formula-safe CSV export (CWE-1236), `ForestRepository` interface, single-pass `O(N)` achievement evaluation, Vite vendor splitting + lazy-loaded views, English/French/Arabic (RTL) i18n, Error Boundary, and accessible dialogs.
- Added ESLint, Prettier, `.nvmrc`, GitHub Actions CI, Dependabot, ADRs, `SECURITY.md`, and `docs/RUNBOOK.md`.
