# ADR 002: Persistent PowerShell Win32 Helper

**Status:** Accepted

## Context
Spawning a new `powershell.exe` process and compiling inline C# `Add-Type` every 2–5 seconds wastes CPU and battery.

## Decision
Run a single long-lived PowerShell helper inside `WindowWatcherService` (`electron/services/windowWatcher.ts`) reading static commands (`POLL`, `LIST`, `EXIT`) over stdin and returning single-line JSON over stdout, with per-command timeouts, dynamic `GetWindowTextLength` sizing (capped at 512 chars), and bounded restart backoff (max 3 retries).

## Consequences
Dramatically lower polling overhead with zero native npm addons and no shell string interpolation of untrusted inputs.
