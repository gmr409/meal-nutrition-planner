# Meal classification and flexible planning extension v1.0

Status: proposed MNP v2.1 extension for owner review, December 13, 2026. The owner requested variable meal frequency and classification-dependent scoring. The numerical parameters below are proposed MNP engineering choices, not published diet rules or individualized nutritional advice. Existing MNP v2.0 and profile v1.0 results remain reproducible.

## Classification and scoring context

Separate a recipe's descriptive category from the planned eating occasion and its scoring class. Use stable IDs and versioned mappings. Breakfast, lunch and dinner retain their existing parameters. Snack, pre-workout and post-workout are additional occasion types; workout timing does not establish a nutritional requirement. A user-defined label maps explicitly to a supported scoring class. A new class requires a complete, versioned parameter definition for the selected profile. Do not infer a class from time, recipe name, energy content or desired score.

| Occasion ID | Default scoring class |
|---|---|
| breakfast | breakfast |
| lunch | lunch |
| dinner | dinner |
| snack | snack |
| pre-workout | snack, explicitly changeable |
| post-workout | snack, explicitly changeable |
| custom | explicit selection required |

Morning, afternoon and evening snacks use the snack class. A substantial post-workout meal may use breakfast, lunch or dinner if explicitly selected before assessment. Preserve the chosen class throughout optimization. Unknown class or missing mapping returns INCOMPLETE; invalid mapping returns INVALID_INPUT. Reclassification creates a new assessment, never an optimization move.

## Profile parameter extension

Each profile version 1.1 retains its version 1.0 weights, food classifications, quality ratios, modifiers and breakfast/lunch/dinner thresholds. Add the following snack parameters. These are deliberately smaller than main-meal targets; they are project defaults proposed for review, not evidence of a dietary requirement.

| Parameter per serving | South Beach | Abs Diet | Beach Abs |
|---|---:|---:|---:|
| Energy band L,H (kcal) | 100,250 | 100,250 | 100,250 |
| Protein minimum (g) | 10 | 15 | 12 |
| Fiber minimum (g) | 3 | 3 | 3 |
| Unsaturated fat ratio minimum | 0.75 | 0.65 | 0.70 |
| Saturated fat cap (g) | 2 | 2.5 | 2 |
| Added sugar cap (g) | 2.5 | 2.5 | 2.5 |
| Sodium cap (mg) | 250 | 250 | 250 |
| Micronutrient target multiplier | 0.5 | 0.5 | 0.5 |
| Qualifying Power groups target | Not applicable | 2 | 2 |

For snack micronutrients, multiply each of the eight shared v2.0 targets by 0.5; targets are calcium 130 mg, iron 1.8 mg, potassium 470 mg, magnesium 42 mg, vitamin C 9 mg, vitamin D 2 mcg, vitamin B12 0.24 mcg and folate 40 mcg DFE. For Abs Diet and Beach Abs, replace the Power group target denominator of 3 with 2; minimum qualifying portion rules remain unchanged. Main-meal multiplier remains 1 and Power group target remains 3 where applicable.

Use existing criterion formulas, weights, missing-data intervals and unrounded 95 acceptance threshold. Resolve the parameter set from profile ID/version and scoring class before computing factors. Never divide thresholds by meal count or silently scale a score. All eight criteria remain active; unknown inputs remain unknown. The snack energy band is a hard feasibility constraint for optimization, as with main meals. A score of 95 alone does not establish daily adequacy.

## Data contract

- MealClassification: stable ID, display label, version, default scoring class mapping and active status.
- ProfileClassParameters: profile ID/version, scoring class ID, energy band, protein and fiber floors, fat ratio and caps, sodium and added sugar caps, micronutrient targets, modifier parameters and provenance.
- RecipeRevision: immutable recipe ID/revision, ingredients, yield, descriptive categories and image references.
- MealAssessment: recipe revision, serving basis, profile ID/version, evaluation version, scoring class ID and parameter version, resolved parameter snapshot, criterion results, score/interval and evidence status.
- MealPlan: stable ID, date range, optional selected daily target set/version.
- PlanDay: stable ID, local calendar date, ordered collection of planned meal entries.
- PlannedMeal: stable ID, day ID, sequence, optional local time, occasion ID, scoring class ID, recipe revision reference, positive serving multiplier and optional assessment reference.

Permit zero or more entries per day, repeated occasions, multiple uses of a recipe, and independent timing and order. No fixed three-slot schema or six-meal maximum. Validate unique entry IDs, valid references, positive finite servings, valid local times and deterministic ordering. Changing the planned serving amount updates totals; any score for a changed portion must be recalculated on that portion rather than copied from the original serving.

## Daily plan aggregation

Sum each nutrient across all planned portions using per-serving totals times serving multipliers. Preserve unknown totals and report known partial amounts and missing entries. An empty plan has zero planned intake, not evidence of actual intake. Grocery aggregation traverses all entries and combines compatible quantities; repeated recipes count each planned portion.

Daily targets are independently configured, versioned and optional. Store target metric, unit, lower/upper bound, provenance and applicable date range. Compare complete daily totals against explicit bounds; report NOT_CONFIGURED when no target exists and INCOMPLETE when required intake is unknown. Do not infer daily requirements from meal count, sum meal targets into a prescribed daily allowance, or average individual MNP scores into a daily adequacy score. Adding meals must not alter the score of an unchanged recipe assessed against the same context. Plan-level optimization and individualized energy prescription are outside this extension.

## Acceptance scenarios

| ID | Fixture | Expected result |
|---|---|---|
| CL-01 | Existing breakfast/lunch/dinner fixtures | Exact original v2.0 scores under corresponding v2.1 context. |
| CL-02 | Beach Abs snack, 150 kcal, 12 g protein, eligible protein ratio 1, 3 g fiber, qualifying carb ratio 1, zero added sugar, unsaturated ratio 0.70, saturated fat 2 g, sodium 250 mg, all eight micronutrients at snack targets, two qualifying groups, zero discretionary energy | All factors 1; score 100. |
| CL-03 | Same CL-02 fixture assessed as breakfast | Energy factor 150/450 = 1/3; energy deduction 13.333333 points; score below 95. |
| CL-04 | CL-02 with sodium unknown | Score null; interval [95,100]; INCOMPLETE. |
| CL-05 | Snack candidate 260 kcal, otherwise perfect factors | Reject as outside snack energy band even if weighted score exceeds 95. |
| CL-06 | Custom occasion without mapping | INCOMPLETE; no fallback to breakfast. |
| CL-07 | Six entries of 150 kcal, two servings each | Daily energy 1800 kcal; no daily adequacy claim without configured targets. |
| CL-08 | Add seventh entry of 100 kcal | Daily energy 1900 kcal; all prior entries retained. |
| CL-09 | Two entries of same recipe containing 40 g oats, multipliers 1 and 1.5 | Grocery oats 100 g. |
| CL-10 | One planned entry missing sodium | Daily sodium null; known partial and missing entry identified. |
| CL-11 | Reclassify snack to lunch | New assessment context; original score preserved. |
| CL-12 | Optimization proposes changing class to meet target | Reject move. |
| CL-13 | Six-meal plan with daily energy cap 1700 and known total 1800 | Daily cap exceeded by 100 kcal, regardless of individual scores. |

These fixtures are synthetic. Automated implementation and tests remain pending.

## Versioning and rollout

MNP v2.1 uses evaluation and optimization methodology v2.1 and profile versions 1.1. The extension is normative only after owner approval and merge; until then main retains v2.0. Preserve prior source versions through Git history and record assessment versions. Apply the extension alongside existing formulas; the class-specific parameter rules take precedence only for the new scoring context. No changes to approved main-meal numeric parameters, visual themes or technology stack.
