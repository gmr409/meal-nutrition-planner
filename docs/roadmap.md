# Development roadmap

| ID | Work | Acceptance criteria |
|---|---|---|
| MNP-001 | Baseline and tooling | Install dependencies, commit lockfile, build successfully, configure lint and unit tests; record results. |
| MNP-002 | Domain model | Stable IDs, typed ingredient/meal/plan schemas, provenance, explicit unknown nutrients and compatible units. |
| MNP-003 | Meal migration | Reconcile original five-day plan, other discussed meals and grocery standard; record source gaps and duplicates. |
| MNP-004 | Nutrition engine | Calculate serving-scaled totals; preserve unknown values; test units and rounding. Document proposed scoring rubric separately for approval. |
| MNP-005 | UI foundation | Responsive navigation, dashboard, accessible controls, design tokens and reusable components. |
| MNP-006 | Meal library | Search/filter, stable detail routes, ingredient portions, nutrition, optimization notes and MNP layout for every recovered meal. |
| MNP-007 | Weekly planner | Seven-day grid, meal selection, serving adjustments, daily totals, persistence and reset. |
| MNP-008 | Grocery builder | Aggregate compatible quantities, department grouping, checklist and export; test incompatible units. |
| MNP-009 | MNP assets | Approved meal photographs and profiles, provenance, alt text and responsive rendering. |
| MNP-010 | Release | Unit/integration/browser tests, CI, documented GitHub Pages deployment and user-approved release. |

Dependencies: 001 precedes implementation; 002 precedes 004, 006, 007 and 008. Migration and UI foundation can proceed independently. Missing source data blocks complete migration, not development with clearly labeled test fixtures.
