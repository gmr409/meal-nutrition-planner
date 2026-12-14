# Domain contracts and baseline verification

## Scope and handoff comparison

Fetched main before implementation on December 14, 2026 at `a5933db`, matching the attached December 13 snapshot. The untracked `codex-handoff.md` is preserved and excluded from this change. Implementation was prepared on `codex/tooling-domain-contracts`. The owner subsequently authorized committing, merging and pushing through session close. No deployment is included.

The baseline build passed after dependency installation. The earlier missing `tsc` failure was caused by absent dependencies. The shell still has no routes, catalog-backed meal pages, planner, persistence, grocery workflow or nutrition engine. Existing recipe and archive data are provisional bootstrap records, not completed historical migration. No source facts, nutrients or historical scores were added.

## Contracts

`src/domain/contracts.ts` defines strict Zod schemas and inferred TypeScript types for ingredients, per-nutrient evidence, quantities, recipes/revisions, historical archives, meal classifications, profile/class parameters, current assessments, daily target sets and flexible plans. Domain modules have no React, filesystem or browser-storage dependencies.

- Nutrients retain units, basis, source identity/version, retrieval date, source type, substitution flag and estimated/source-reported/verified/unknown status. Unknown requires null; a known value requires provenance. Absent nutrient entries remain unavailable, never implicit zero. Supplied verification status is an evidence claim, not verification performed by validation.
- Quantities and servings are finite and positive when known. Historical unknown quantities and yields remain null. Nutrients are finite and nonnegative. Ingredient fractions use the approved 0.5 g per 100 g source-rounding tolerance without changing values.
- Recipes retain category-independent stable IDs, yield, parent revisions, ingredients, preparation, provenance and assets. `assertImmutableRevisions` compares old revision bodies before accepting edits; changes append new revisions. Reference checks reject cycles and missing parents.
- Historical archives retain provisional scores and null current scores. Current assessments have a separate contract with exact revision, portion multiplier, profile/evaluation/parameter versions, class, parameter snapshot, eight criterion results, interval and evidence. Validation checks arithmetic consistency without calculating nutrition factors or certifying a recipe. Changed portions or classes invalidate attached assessment references.
- Classification defaults follow extension v1.0. Workout occasions default to snack; explicit overrides are allowed; custom occasions require mapping. Unknown occasion or missing mapping is INCOMPLETE; malformed selected classes are INVALID_INPUT. Context resolution requires one supplied versioned parameter definition. It never infers a class from time, calories or recipe name.
- Plans contain zero-or-more entries per day, optional local time, repeated recipes/occasions and stable entry/day IDs. Dates, ranges, sequence uniqueness and references are checked. `normalizePlan` returns a copy sorted by date and sequence; timing does not override sequence. There is no six-entry maximum.
- Daily target sets are optional and independently versioned, with explicit nutrient units, bounds, provenance and applicability dates. Daily totals and adequacy evaluation remain unimplemented; no needs are inferred from meal count.

`src/domain/validation.ts` separates structural errors from readiness diagnostics. Reviewed recipes require resolved ingredient references. Provisional recipes may retain unresolved ingredient references as readiness gaps. Published assets require a matching recipe directory, alt text and an existing file through a caller-supplied adapter. The build checks stored paths; publication rights still require source review.

`src/domain/units.ts` combines exact compatible metric units or identical household units. Callers must group a single ingredient/preparation state first. It never combines mass with volume or silently translates household units. Edible mass requires an explicit quantity mass or a food-specific sourced conversion. Historical estimated mass retains its status. Grocery traversal and serving-scaled nutrition calculations remain later tasks.

## Compatibility strategy

The recipe/archive JSON and bootstrap JSON Schemas are unchanged. Curated recipes/archives pass both Ajv draft-2020-12 validation and the stricter Zod runtime boundary. Zod narrows arbitrary bootstrap strings to stable IDs and supported units, rejects nonfinite numbers and preserves nulls. Future legacy records outside these limits need an explicit documented migration rather than coercion. Bootstrap schemas alone are not production acceptance gates.

The real recipe, r1/r2 and both archive entries remain intact. Validation reports 27 preparation, ingredient-reference and edible-mass readiness diagnostics. Ingredient and executable profile parameter catalogs are empty, no current assessment exists, and asset publication is pending. Structural success does not resolve these gaps. The current shell does not yet load the catalog into the UI.

## Verification

Verified with Node 24.3.0 and npm 11.4.2. `.nvmrc` pins that Node version; `package-lock.json` records resolved dependencies and is included with this implementation.

| Command | Result |
|---|---|
| `npm ci` | Clean lockfile installation passed; npm reported zero vulnerabilities |
| `npm run lint` | ESLint passed |
| `npm test` | Vitest passed: 27 tests |
| `npm run build` | TypeScript, curated-data validation and Vite production build passed |
| `npm run validate:data` | One recipe and one historical archive accepted; 27 readiness diagnostics |
| `git diff --check` | Passed |

Fixtures under `tests/fixtures` are explicitly synthetic. Tests cover missing/invalid IDs, quantities and servings, nutrient evidence and nulls, units, revision/assessment/plan references, duplicate IDs, parent cycles, assets, optional timing, seven repeated entries, deterministic order, custom mapping, versioned context, portion/class reassessment and preservation of the real archive. CL-06 is implemented; CL-11 has contract-level reference coverage. Other CL scoring, aggregation, adequacy and optimization scenarios remain deferred to engine/planner tasks. No browser checks were run because this change does not implement UI behavior. CI and deployment remain unconfigured.

An initial `tsx` CLI invocation hit a sandbox IPC socket restriction. The script now uses `node --import tsx` and runs without opening that socket.

## Discrepancies and open decisions

- Current repository AGENTS.md and standards use approved MNP v2.1. Earlier chat instructions referred to v1.0. This task follows the user's explicit request to use current repository rules. The historical standard remains unchanged.
- `docs/codex-first-task.md` still describes qualitative score status. Current approved v2.1 governance applies to new assessments; historical scores remain provisional. README wording about defining new scoring rules was corrected to implementing approved parameters.
- Recover the original five-day plan, grocery standard v3.0, ingredient identities and food-specific portion sources under MNP-003. Resolve possible duplicates and asset rights under MNP-003/MNP-009.
- Populate executable profile parameters from approved versions and implement all MNP-004 evaluation/optimization acceptance scenarios. Numeric rules are already approved; no redesign is included here.
- Integrate catalog readiness into the UI, daily totals, target comparisons, grocery traversal and local storage in their roadmap tasks. An assessment contract is not an evaluation engine.
- License selection, final typography, accessible UI verification and backend persistence strategy remain open.
