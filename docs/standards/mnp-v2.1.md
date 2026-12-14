# Meal Nutrition Profile (MNP) v2.1

Status: Approved by the repository owner on December 13, 2026.
Supersedes: [MNP v2.0](mnp-v2.0.md).
Visual standard: [MNP Design Standard v1.0](../design-system.md), unchanged.

## Scope

MNP defines a reproducible, profile-driven meal evaluation and optimization process and a standard format for presenting its results. It is an application standard, not a clinically validated measure or individualized dietary prescription.

## Normative specifications

| Specification | Approved version |
|---|---|
| [Meal evaluation methodology](meal-evaluation-methodology.md) | 2.1 |
| [Meal optimization methodology](meal-optimization-methodology.md) | 2.1 |
| [Abs Diet profile](nutrition-profiles/abs-diet.md) | 1.1 |
| [South Beach profile](nutrition-profiles/south-beach.md) | 1.1 |
| [Beach Abs profile](nutrition-profiles/beach-abs.md) | 1.1 |

| [Meal classification and flexible planning](meal-classification-and-planning.md) | 1.0 |

The selected profile version and scoring class determine weights, thresholds, dietary classification and applicable scoring modifiers. The shared methodology defines nutrient calculations, scoring functions, deductions, source precedence, missing-data handling and acceptance tests. The optimization methodology defines candidate generation, feasibility, ranking and termination. Apply these specifications together. Do not substitute a different profile during optimization.

## Required evaluation behavior

1. Identify the recipe revision, serving count, meal occasion, resolved scoring class and selected nutrition profile version.
2. Resolve ingredient quantities and preparation states against documented nutrient sources.
3. Calculate per-serving nutrients and all eight criterion factors using the approved formulas. Preserve estimates, provenance and unknown values.
4. Calculate weighted points and deductions. Compare the unrounded score against the 95/100 target. Missing scoring inputs produce an incomplete assessment and score interval, not an assumed zero or a renormalized score.
5. Apply explicit hard constraints. Optimize feasible recipes under the same selected profile. Report unmet targets, search limits and incomplete inputs explicitly.
6. Store results against recipe and profile revisions and resolved scoring class and parameter versions. Preserve historical scores as provisional until recalculated.

## Flexible meal planning

Support zero or more ordered meal entries per day, optional timing, repeated occasions and explicit scoring-class selection. Use class-specific parameters for analysis and optimization. Aggregate all planned portions for daily totals and groceries; evaluate daily adequacy separately against configured targets.

## Required meal profile content

Meal identity, stable ID, category, description, photograph, serving size, numbered ingredient quantities, preparation instructions and timing, recipe revision, selected profile and version, scoring class and parameter version, overall score or incomplete status, criterion points and deductions, nutrient values and verification status, calories, protein, carbohydrates, total and saturated fat, fiber, total and added sugars, sodium, omega-3 and relevant micronutrients, macro distribution, allergens, dietary considerations, optimization notes and grocery integration. Mark unknown nutrients unavailable. Include source provenance and indicate whether values are estimates.

Use the approved editorial desktop layout (Option B), mobile-first meal card (Option D), split-panel shareable infographic (Option A), Botanical light theme and Graphite dark theme. Maintain the separation of meal data, visual assets and presentation.

## Governance and acceptance

The owner approved the MNP v2.0 baseline and the v2.1 flexible classification extension on December 13, 2026. Changes to approved rules require explicit owner approval and a version increment. Historical scores must not be silently certified. Approval of the functional specification does not establish clinical validity, source-data verification, implementation completeness or test completion.

Implementation acceptance requires the shared and profile-specific synthetic tests, reproducible nutrient calculations, constraint enforcement, missing-data handling and optimization outcome tests. The software implementation and automated testing remain pending.

