# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-07-15 — Card editor stage-save propagation

- Refined card editing reliability: saving a new stage from the card editor now uses the same stage-derived progress rule as drag/drop, keeping project metrics, earned value, resources, and reports synchronized.
- Added focused QA coverage for editor-stage saves and refreshed the static public build through the release flow.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.
