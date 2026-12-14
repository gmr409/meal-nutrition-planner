# South Beach evaluation profile v1.1

Status: Approved by the repository owner on December 13, 2026. Profile ID: south-beach. Uses [shared evaluation methodology v2.1](../meal-evaluation-methodology.md) and [optimization methodology](../meal-optimization-methodology.md). All numerical rules are approved MNP engineering rules, not clinical or author-defined standards.

## Dietary foundation

[Mayo Clinic, South Beach Diet](https://www.mayoclinic.org/healthy-lifestyle/weight-loss/in-depth/south-beach-diet/art-20048491). Lean proteins, unsaturated fats, whole grains, vegetables and fruit inform this Phase 2/3-inspired profile. No Phase 1 or ketogenic restrictions. MNP thresholds and weights are independent design choices.

No Power 12 modifier. Apply the shared protein factor. Prefer qualifying carbohydrate sources and unsaturated fat via the greater weights and stricter thresholds below.

## Scoring parameters

The approved [classification extension](../meal-classification-and-planning.md) adds snack scoring. Main-meal parameters and weights remain unchanged.

| Criterion | Weight |
|---|---:|
| Energy | 20 |
| Protein | 15 |
| Fiber | 15 |
| Carbohydrate quality | 20 |
| Fat quality | 15 |
| Micronutrients | 5 |
| Sodium/added sugar | 5 |
| Processing | 5 |
| Total | 100 |

| Parameter | Breakfast | Lunch/dinner |
|---|---:|---:|
| Energy L,H (kcal) | 450,600 | 500,700 |
| Protein minimum (g) | 35 | 40 |
| Fiber minimum (g) | 10 | 12 |
| Unsaturated fat ratio minimum | 0.75 | 0.75 |
| Saturated fat maximum (g) | 5 | 6 |
| Added sugar maximum (g) | 5 | 5 |
| Sodium maximum (mg) | 600 | 700 |

Use class-specific micronutrient targets and shared classification rules. Protein factor = 0.8*floorScore(P,Pmin)+0.2*proteinQuality. Other factors use the shared formulas unchanged. Score = 20*E + 15*P + 15*F + 20*C + 15*Q + 5*M + 5*S + 5*R. Deduction for criterion k = weight_k*(1-factor_k). Full credit at thresholds; partial credit follows shared clamped linear functions. Unrounded score >=95 meets target; >=90 and <95 requires optimization; <90 requires revision. Hard constraints override scores. Unknown inputs result in null score and an interval, not assumed zero or reweighting. Preserve provenance and estimates per nutrient. Reference sources: [USDA FDC](https://fdc.nal.usda.gov/data-documentation/), exact manufacturer labels, [FDA Daily Values](https://www.fda.gov/food/nutrition-facts-label/daily-value-new-nutrition-and-supplement-facts-labels) and shared source precedence.

## Snack parameters

| Parameter | Snack |
|---|---:|
| Energy L,H (kcal) | 100,250 |
| Protein minimum (g) | 10 |
| Fiber minimum (g) | 3 |
| Unsaturated fat ratio minimum | 0.75 |
| Saturated fat maximum (g) | 2 |
| Added sugar maximum (g) | 2.5 |
| Sodium maximum (mg) | 250 |
| Micronutrient target multiplier | 0.5 |

Use the approved classification extension for resolved class mapping, micronutrient targets, and acceptance tests. No other numerical rules change.

## Worked synthetic tests

Test A, lunch: 600 kcal; protein 40 g, eligible ratio 1; fiber 12 g; qualifying carb ratio 1; added sugar 0 g; unsaturated ratio 0.75; saturated fat 6 g; sodium 500 mg; all eight micronutrients at target; discretionary energy fraction 0. All factors 1; expected score 100. This is a synthetic feature vector, not a real recipe.

Test B, lunch: 600 kcal; protein 32 g, eligible ratio 0.9; fiber 8 g; qualifying carb ratio 0.8; added sugar 0 g; unsaturated ratio 0.6; saturated fat 8 g; sodium 1050 mg; each micronutrient at 75% of target; discretionary energy fraction 0.1.

| Criterion | Factor (rounded) | Points (rounded) | Deduction (rounded) |
|---|---:|---:|---:|
| Energy | 1.000000 | 20.0000 | 0.0000 |
| Protein | 0.820000 | 12.3000 | 2.7000 |
| Fiber | 0.666667 | 10.0000 | 5.0000 |
| Carbohydrate quality | 0.840000 | 16.8000 | 3.2000 |
| Fat quality | 0.733333 | 11.0000 | 4.0000 |
| Micronutrients | 0.750000 | 3.7500 | 1.2500 |
| Sodium/added sugar | 0.750000 | 3.7500 | 1.2500 |
| Processing | 0.900000 | 4.5000 | 0.5000 |

Expected score 82.100000 (display 82.10); status requires revision. Use unrounded arithmetic and tolerance 1e-6 for expected score. Test C: remove sodium from Test A: criterion S unavailable; interval [95,100], score null, INCOMPLETE. Test D: score exactly 95 with all complete inputs and constraints satisfied passes; 94.999 does not. Test E: any explicitly prohibited ingredient makes candidate infeasible even with score 100. Test F: scale all recipe ingredient masses and serving count by 2; unchanged per-serving score. Optimization reruns this exact profile for each candidate, never substitutes a different profile. See shared optimization test cases for search outcome semantics.
