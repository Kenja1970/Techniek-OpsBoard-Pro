# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-07-06 — Card editor stage propagation

- Fixed card editor stage saves so they share the same stage-driven percent-complete propagation as drag/drop moves, keeping EVM, resource allocation, dashboard history, and reports synchronized.
- Added focused QA coverage for editor-stage saves and refreshed the static `/opsboard` public build through `pnpm run release`.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.
