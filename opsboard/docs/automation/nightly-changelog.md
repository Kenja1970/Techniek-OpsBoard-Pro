# Nightly Changelog

The nightly research routine appends a dated note here on nights when it ships a change (summarizing the research that informed it) or when it finds nothing worth changing.

## 2026-08-13 — Card editor stage-save propagation

- Shipped a focused reliability fix so stage changes saved from the card editor reuse the same stage-derived progress rule as drag/drop moves.
- Added QA coverage proving editor-stage saves update progress, Earned Value, resource allocation, portfolio done counts, and the live history checkpoint while same-stage saves still preserve manual progress.
- No packages, backend services, external AI services, deployment changes, or core data-model changes were added.

## 2026-06-21 — Routine established

- Nightly research-refresh routine scheduled (~03:00 local) and `Guardrails` GitHub Actions workflow added.
- Baseline at v2.1.0: Gantt/critical path, risk register, Earned Value Management, file intake, and 200+ card scaling.
