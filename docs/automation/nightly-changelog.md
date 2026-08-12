# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-08-12 — Profile workspace clear reliability

- Fixed Settings > Clear local data so the active signed-in profile workspace key is cleared before the fresh demo workspace is saved, preventing stale profile-local board data from surviving a reset.
- Added browser QA coverage for active-profile reset persistence while preserving saved profiles and other profile workspaces.
- No packages or major architecture recommendations were added.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.
