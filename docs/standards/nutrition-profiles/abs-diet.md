# Abs Diet evaluation profile v1.1

Status: Approved by the repository owner on December 13, 2026. Profile ID: abs-diet. Uses [shared evaluation methodology v2.1](../meal-evaluation-methodology.md) and [optimization methodology](../meal-optimization-methodology.md). All numerical rules are approved MNP engineering rules, not clinical or author-defined standards.

## Dietary foundation

[David Zinczenko, Abs Diet nutrition rules (2004)](https://www.menshealth.com/weight-loss/a19527589/weight-loss-abs-diet-and-nutrition-rules/). The author's emphasis on a varied set of staple foods informs this profile. MNP thresholds and weights are independent design choices.

Use the Power 12-inspired grouping modifier in the protein factor. Primary groups: almonds/other nuts; beans/legumes; spinach/other green vegetables; low-fat dairy; unsweetened oatmeal; eggs; lean meats/fish; natural peanut butter; olive oil; whole-grain breads/cereals; whey; berries. Map each ingredient to at most one qualifying group, with natural peanut butter, olive oil and whey assigned to their specific groups rather than broader categories. Apply shared minimum portion rules. Group mapping is an MNP adaptation.

## Scoring parameters

The approved [classification extension](../meal-classification-and-planning.md) adds snack scoring. Main-meal parameters and weights remain unchanged.

| Criterion | Weight |
|---|---:|
| Energy | 20 |
| Protein | 25 |
| Fiber | 15 |
| Carbohydrate quality | 10 |
| Fat quality | 10 |
| Micronutrients | 10 |
| Sodium/added sugar | 5 |
| Processing | 5 |
| Total | 100 |

| Parameter | Breakfast | Lunch/dinner |
|---|---:|---:|
| Energy L,H (kcal) | 450,600 | 500,700 |
| Protein minimum (g) | 40 | 45 |
| Fiber minimum (g) | 8 | 10 |
| Unsaturated fat ratio minimum | 0.65 | 0.65 |
| Saturated fat maximum (g) | 6 | 7 |
| Added sugar maximum (g) | 5 | 5 |
| Sodium maximum (mg) | 600 | 700 |

Use class-specific micronutrient targets and shared classification rules. Protein factor = 0.7*floorScore(P,Pmin)+0.2*proteinQuality+0.1*floorScore(powerGroups,Gtarget). Other factors use the shared formulas unchanged. Score = 20*E + 25*P + 15*F + 10*C + 10*Q + 10*M + 5*S + 5*R. Deduction for criterion k = weight_k*(1-factor_k). Full credit at thresholds; partial credit follows shared clamped linear functions. Unrounded score >=95 meets target; >=90 and <95 requires optimization; <90 requires revision. Hard constraints override scores. Unknown inputs result in null score and an interval, not assumed zero or reweighting. Preserve provenance and estimates per nutrient. Reference sources: [USDA FDC](https://fdc.nal.usda.gov/data-documentation/), exact manufacturer labels, [FDA Daily Values](https://www.fda.gov/food/nutrition-facts-label/daily-value-new-nutrition-and-supplement-facts-labels) and shared source precedence.

## Snack parameters

| Parameter | Snack |
|---|---:|
| Energy L,H (kcal) | 100,250 |
| Protein minimum (g) | 15 |
| Fiber minimum (g) | 3 |
| Unsaturated fat ratio minimum | 0.65 |
| Saturated fat maximum (g) | 2.5 |
| Added sugar maximum (g) | 2.5 |
| Sodium maximum (mg) | 250 |
| Micronutrient target multiplier | 0.5 |
| Power group target | 2 |

Gtarget is 2 for snacks and 3 for main meals. Use the approved classification extension for resolved class mapping, micronutrient targets, and acceptance tests. No other numerical rules change.

## Worked synthetic tests

Test A, lunch: 600 kcal; protein 45 g, eligible ratio 1; fiber 10 g; qualifying carb ratio 1; added sugar 0 g; unsaturated ratio 0.65; saturated fat 7 g; sodium 500 mg; all eight micronutrients at target; discretionary energy fraction 0; 3 qualifying Power groups. All factors 1; expected score 100. This is a synthetic feature vector, not a real recipe.

Test B, lunch: 600 kcal; protein 32 g, eligible ratio 0.9; fiber 8 g; qualifying carb ratio 0.8; added sugar 0 g; unsaturated ratio 0.6; saturated fat 8 g; sodium 1050 mg; each micronutrient at 75% of target; discretionary energy fraction 0.1; 2 qualifying Power groups.

| Criterion | Factor (rounded) | Points (rounded) | Deduction (rounded) |
|---|---:|---:|---:|
| Energy | 1.000000 | 20.0000 | 0.0000 |
| Protein | 0.744444 | 18.6111 | 6.3889 |
| Fiber | 0.800000 | 12.0000 | 3.0000 |
| Carbohydrate quality | 0.840000 | 8.4000 | 1.6000 |
| Fat quality | 0.890110 | 8.9011 | 1.0989 |
| Micronutrients | 0.750000 | 7.5000 | 2.5000 |
| Sodium/added sugar | 0.750000 | 3.7500 | 1.2500 |
| Processing | 0.900000 | 4.5000 | 0.5000 |

Expected score 83.662210 (display 83.66); status requires revision. Use unrounded arithmetic and tolerance 1e-6 for expected score. Test C: remove sodium from Test A: criterion S unavailable; interval [95,100], score null, INCOMPLETE. Test D: score exactly 95 with all complete inputs and constraints satisfied passes; 94.999 does not. Test E: any explicitly prohibited ingredient makes candidate infeasible even with score 100. Test F: scale all recipe ingredient masses and serving count by 2; unchanged per-serving score. Optimization reruns this exact profile for each candidate, never substitutes a different profile. See shared optimization test cases for search outcome semantics.
