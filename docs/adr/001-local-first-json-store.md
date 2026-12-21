# ADR 001: Local JSON Store with Rolling Backups

**Status:** Accepted

## Context
Running native C++ addons like `better-sqlite3` on newer Node versions (Node 26 on Windows) breaks installs when prebuilt binaries lag behind.

## Decision
Use an in-memory cached JSON store (`electron/models/stateStore.ts`) with Zod runtime validation, debounced async atomic writes (`.tmp` rename), a rolling `.bak` snapshot, and fail-closed corrupt-file preservation. Isolate persistence behind `ForestRepository` so a SQLite or cloud sync adapter can replace it later.

## Consequences
Zero native build dependencies and reliable portable `.exe` packaging. For multi-year high-volume histories (> 50k sessions), migrating the adapter to SQLite would be warranted.
