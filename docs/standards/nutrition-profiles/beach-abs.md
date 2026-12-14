# Beach Abs evaluation profile v1.1

Status: Approved by the repository owner on December 13, 2026. Profile ID: beach-abs. Uses [shared evaluation methodology v2.1](../meal-evaluation-methodology.md) and [optimization methodology](../meal-optimization-methodology.md). All numerical rules are approved MNP engineering rules, not clinical or author-defined standards.

## Dietary foundation

Custom MNP hybrid of [Zinczenko's Abs Diet](https://www.menshealth.com/weight-loss/a19527589/weight-loss-abs-diet-and-nutrition-rules/) and [South Beach as described by Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/weight-loss/in-depth/south-beach-diet/art-20048491). Retains previously agreed eight criterion weights. Thresholds and modifiers are approved project rules, not a published diet.

Use the Power 12-inspired grouping modifier in the protein factor. Primary groups: almonds/other nuts; beans/legumes; spinach/other green vegetables; low-fat dairy; unsweetened oatmeal; eggs; lean meats/fish; natural peanut butter; olive oil; whole-grain breads/cereals; whey; berries. Map each ingredient to at most one qualifying group, with natural peanut butter, olive oil and whey assigned to their specific groups rather than broader categories. Apply shared minimum portion rules. Group mapping is an MNP adaptation.

## Scoring parameters

The approved [classification extension](../meal-classification-and-planning.md) adds snack scoring. Main-meal parameters and weights remain unchanged.

| Criterion | Weight |
|---|---:|
| Energy | 20 |
| Protein | 20 |
| Fiber | 15 |
| Carbohydrate quality | 15 |
| Fat quality | 10 |
| Micronutrients | 10 |
| Sodium/added sugar | 5 |
| Processing | 5 |
| Total | 100 |

| Parameter | Breakfast | Lunch/dinner |
|---|---:|---:|
| Energy L,H (kcal) | 450,600 | 500,700 |
| Protein minimum (g) | 35 | 40 |
| Fiber minimum (g) | 8 | 10 |
| Unsaturated fat ratio minimum | 0.7 | 0.7 |
| Saturated fat maximum (g) | 5 | 6 |
| Added sugar maximum (g) | 5 | 5 |
| Sodium maximum (mg) | 600 | 700 |

Use class-specific micronutrient targets and shared classification rules. Protein factor = 0.7*floorScore(P,Pmin)+0.2*proteinQuality+0.1*floorScore(powerGroups,Gtarget). Other factors use the shared formulas unchanged. Score = 20*E + 20*P + 15*F + 15*C + 10*Q + 10*M + 5*S + 5*R. Deduction for criterion k = weight_k*(1-factor_k). Full credit at thresholds; partial credit follows shared clamped linear functions. Unrounded score >=95 meets target; >=90 and <95 requires optimization; <90 requires revision. Hard constraints override scores. Unknown inputs result in null score and an interval, not assumed zero or reweighting. Preserve provenance and estimates per nutrient. Reference sources: [USDA FDC](https://fdc.nal.usda.gov/data-documentation/), exact manufacturer labels, [FDA Daily Values](https://www.fda.gov/food/nutrition-facts-label/daily-value-new-nutrition-and-supplement-facts-labels) and shared source precedence.

## Snack parameters

| Parameter | Snack |
|---|---:|
| Energy L,H (kcal) | 100,250 |
| Protein minimum (g) | 12 |
| Fiber minimum (g) | 3 |
| Unsaturated fat ratio minimum | 0.70 |
| Saturated fat maximum (g) | 2 |
| Added sugar maximum (g) | 2.5 |
| Sodium maximum (mg) | 250 |
| Micronutrient target multiplier | 0.5 |
| Power group target | 2 |

Gtarget is 2 for snacks and 3 for main meals. Use the approved classification extension for resolved class mapping, micronutrient targets, and acceptance tests. No other numerical rules change.

## Worked synthetic tests

Test A, lunch: 600 kcal; protein 40 g, eligible ratio 1; fiber 10 g; qualifying carb ratio 1; added sugar 0 g; unsaturated ratio 0.7; saturated fat 6 g; sodium 500 mg; all eight micronutrients at target; discretionary energy fraction 0; 3 qualifying Power groups. All factors 1; expected score 100. This is a synthetic feature vector, not a real recipe.

Test B, lunch: 600 kcal; protein 32 g, eligible ratio 0.9; fiber 8 g; qualifying carb ratio 0.8; added sugar 0 g; unsaturated ratio 0.6; saturated fat 8 g; sodium 1050 mg; each micronutrient at 75% of target; discretionary energy fraction 0.1; 2 qualifying Power groups.

| Criterion | Factor (rounded) | Points (rounded) | Deduction (rounded) |
|---|---:|---:|---:|
| Energy | 1.000000 | 20.0000 | 0.0000 |
| Protein | 0.806667 | 16.1333 | 3.8667 |
| Fiber | 0.800000 | 12.0000 | 3.0000 |
| Carbohydrate quality | 0.840000 | 12.6000 | 2.4000 |
| Fat quality | 0.761905 | 7.6190 | 2.3810 |
| Micronutrients | 0.750000 | 7.5000 | 2.5000 |
| Sodium/added sugar | 0.750000 | 3.7500 | 1.2500 |
| Processing | 0.900000 | 4.5000 | 0.5000 |

Expected score 84.102381 (display 84.10); status requires revision. Use unrounded arithmetic and tolerance 1e-6 for expected score. Test C: remove sodium from Test A: criterion S unavailable; interval [95,100], score null, INCOMPLETE. Test D: score exactly 95 with all complete inputs and constraints satisfied passes; 94.999 does not. Test E: any explicitly prohibited ingredient makes candidate infeasible even with score 100. Test F: scale all recipe ingredient masses and serving count by 2; unchanged per-serving score. Optimization reruns this exact profile for each candidate, never substitutes a different profile. See shared optimization test cases for search outcome semantics.
