# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.

## 2026-08-06 — Local profile clear persistence

- Fixed Settings > Clear local data so the active signed-in profile workspace key is cleared before a fresh demo workspace is saved, preventing stale profile-specific board data from returning after a clear.
- Added QA coverage for active-profile key replacement, legacy key cleanup, fresh demo save, and local profile preservation.
