# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.

## 2026-07-29 — Local data reset reliability

- Settings → Clear local data now clears the active signed-in profile workspace key and the legacy workspace key before saving a fresh demo workspace, while preserving local profile records.
- Added focused browser QA coverage for stale active-profile and legacy localStorage reset behavior.
- Restored the zero-dependency `pnpm run release` harness and `/opsboard` public build refresh path for this main-based branch.
