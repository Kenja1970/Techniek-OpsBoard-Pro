# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-07-21 — Card editor schedule/save reliability

- Shipped a focused card-editor save fix: start dates are editable and validated against due dates, and editor-only stage changes now apply the same stage-derived progress rule used by drag/drop.
- Added browser QA coverage for schedule persistence, invalid schedule rejection, EVM/history propagation, and same-stage manual progress preservation.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.
