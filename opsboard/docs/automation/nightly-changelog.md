# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-07-04 — Card editor stage-save propagation

- Fixed a card editing reliability gap: saving a different Stage from the card editor now uses the same stage-driven progress propagation as drag-and-drop moves, so progress, EVM, reports, history, and activity stay synchronized.
- Added a focused browser-QA regression group and a zero-dependency `pnpm run release` command that refreshes the root `/opsboard` public build artifact.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.
