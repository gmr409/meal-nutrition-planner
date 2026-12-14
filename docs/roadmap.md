# Development roadmap

| ID | Work | Acceptance criteria |
|---|---|---|
| MNP-001 | Baseline and tooling | Install dependencies, commit lockfile, build successfully, configure lint and unit tests; record results. |
| MNP-002 | Domain model | Stable IDs, typed ingredient/meal/plan/classification schemas, provenance, explicit unknown nutrients and compatible units. |
| MNP-003 | Meal migration | Reconcile original five-day plan, other discussed meals and grocery standard; record source gaps and duplicates. |
| MNP-004 | Nutrition engine | Calculate serving-scaled totals; preserve unknown values; test units and rounding. Implement the approved [MNP v2.1](standards/mnp-v2.1.md) evaluation, optimization and three nutrition profiles; pass their synthetic acceptance tests. |
| MNP-005 | UI foundation | Responsive navigation, dashboard, accessible controls, design tokens and reusable components. |
| MNP-006 | Meal library | Search/filter, stable detail routes, ingredient portions, nutrition, optimization notes and MNP layout for every recovered meal. |
| MNP-007 | Weekly planner | Seven-day grid, variable ordered meal entries per day, optional timing, meal selection, serving adjustments, daily totals, persistence and reset. |
| MNP-008 | Grocery builder | Aggregate compatible quantities, department grouping, checklist and export; test incompatible units. |
| MNP-009 | MNP assets | Approved meal photographs and profiles, provenance, alt text and responsive rendering. |
| MNP-010 | Release | Unit/integration/browser tests, CI, documented GitHub Pages deployment and user-approved release. |
| MNP-011 | Local backup | Export and import private planning data with validation and a clear recovery workflow. |
| MNP-012 | Backend persistence decision | Evaluate storage, hosting, authentication, privacy, backups and migration; document an approved strategy before implementation. |
| MNP-013 | Accounts and sync | Support multiple users, cross-device plan synchronization and recovery, subject to the approved persistence strategy. |
| MNP-014 | Meal editing | Create and edit meals in the app and persist changes across devices, with provenance and revision history. |
| MNP-015 | Shared plans | Share plans between users with appropriate access controls. |
| MNP-016 | Food data management | Support a larger or frequently updated food database with documented sources and update workflows. |

Dependencies: 001 precedes implementation; 002 precedes 004, 006, 007 and 008. Migration and UI foundation can proceed independently. Missing source data blocks complete migration, not development with clearly labeled test fixtures.

The MVP bundles meal and ingredient data with the site and stores private plans locally. Backend capabilities are future work: MNP-012 precedes MNP-013 through MNP-016. MNP-011 provides a local recovery option without deciding the backend strategy. Ordering and release scope for future work remain open.

For MNP-002, MNP-004, MNP-007 and MNP-008, implement the [approved v2.1 classification extension](standards/meal-classification-and-planning.md) before implementation.

MNP-001/MNP-002 implementation: reproducible tooling, runtime contracts, build-time structural/reference validation, classification context and flexible plan validation are implemented. The lockfile is included in the repository. Verification and remaining data-readiness gaps are recorded in [domain contracts](domain-contracts.md). Scoring, daily aggregation and optimization scenarios belong to MNP-004/MNP-007/MNP-008 and are not claimed complete here.

Recipe storage bootstrap: [initial schema and migrated recipe](recipe-storage.md). Complete production domain validation, ingredient reconciliation, machine-readable profiles and assessment schema under MNP-002/MNP-004. Complete source recovery and duplicate checks under MNP-003; publish approved assets under MNP-009.
