# Security Policy

## Reporting a Vulnerability

This repository is currently private. If you discover a security issue, please report it directly to the repository owner before opening a public issue.

## Security Model Summary

- Offline-first Electron desktop app with `contextIsolation: true`, `nodeIntegration: false`, and `sandbox: true`.
- Strict offline `Content-Security-Policy` blocking remote network connections and external navigation.
- Runtime `zod` schema validation on every IPC payload and imported JSON backup.
- CSV formula injection neutralization (`CWE-1236`) on exported logs and session history.
- ReDoS guards on user-authored category regex rules.
- Structured JSON logs redact secrets and raw window titles.
