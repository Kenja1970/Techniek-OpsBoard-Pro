# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-08-02 — Profile-aware workspace clearing

- Fixed Settings > Clear local data so signed-in profile workspaces are cleared/reset through the same path as legacy single-user storage while local profile records remain available.
- Added browser QA coverage for the active profile key, legacy key removal, demo reset persistence, and profile preservation.
- Restored the zero-dependency release harness and public `/opsboard` build refresh required for GitHub/Cloudflare validation.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.
