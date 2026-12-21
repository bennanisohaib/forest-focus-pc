# Contributing

Contributions are welcome once the repository is open to collaborators.

## Local Workflow
1. Ensure Node.js 22+ is installed (see `.nvmrc`).
2. Install exact dependencies with `npm ci`.
3. Create a short-lived feature branch from `main`.
4. Keep changes aligned with the MVC + Service Layer layout (`models/`, `services/`, `controllers/`, `components/views/`).
5. Run all checks before opening a pull request:
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```
6. Use concise Conventional Commit messages (`feat:`, `fix:`, `refactor:`, `sec:`, `perf:`, `test:`, `ui:`, `build:`, `docs:`).
