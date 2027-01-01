# AGENTS.md - Developer Guide for AI Coding Assistants

This guide is for AI coding assistants working on jest-ratchet.

## Project Overview

A Jest coverage watcher that raises `coverageThreshold` each time coverage
improves, so coverage only goes up. Tested with Jest 27-30 on Node 20-26.

## Layout

- `src/` - reporter source; `types/`, `__mocks__/`.
- `e2e/` - end-to-end tests against real Jest versions.
- `example/` - sample project.

## Build, Test, and Lint Commands

```bash
mise install          # tools pinned in .config/mise.toml
hk check --all        # every check CI runs
hk fix --all          # apply automatic fixes where a step supports them
```

The checks in `.config/hk.pkl` are: `tslint`, `tsc`, `jest`, `e2e`. The
pre-commit hook runs the linters without changing files.

## Notes

Run `npm ci` first so the linters exist. `compat.yml` runs the Jest and Node
matrix.

## Git Workflow

- Main branch: `main`, protected by a ruleset; changes land through
  squash-merged pull requests.
- Commit messages and pull request titles follow Conventional Commits (`feat:`,
  `fix:`, `chore:`, `ci:`, `docs:`).
- CI (`.github/workflows/check.yml`) runs the same hk steps through the shared
  markis/.github hk-check workflow; the status check is `check / hk`.
- Renovate (`.github/renovate.json5`, shared presets from
  markis/renovate-config) opens dependency and tool-version updates.
