# MNP functional specification: profile-driven meal analysis and optimization

Version: 1.0  
Date: 2026-12-12  
Status: Owner-confirmed core requirements; detailed profile rules and engineering design pending approval.

## 1. Purpose and scope

Meal Nutrition Planner (MNP) supports nutritional analysis, meal optimization, weekly meal planning and grocery list building. Its primary optimization function is to accept any meal and produce a revised recipe with an MNP score of at least 95/100 under the nutrition profile selected by the user.

A nutrition profile defines the dietary objectives, rules and preferences used to assess and optimize meals. No universal MNP score exists independently of a profile. The same meal might receive different scores and require different modifications under different profiles.

This specification extends [Requirements](requirements.md), [Architecture](architecture.md) and the [MNP content standard](standards/mnp-v1.0.md). It governs profile-dependent analysis and optimization. The existing [Design System](design-system.md) remains authoritative for visual presentation.

## 2. Functional requirements

| ID | Requirement |
|---|---|
| FR-01 | Accept meals from photographs, recipes, ingredient lists or existing meal records. |
| FR-02 | Allow the user to select an available nutrition profile and its applicable phase before analysis or optimization. |
| FR-03 | Calculate nutritional composition independently of the selected profile. |
| FR-04 | Evaluate the meal against the selected profile's versioned rules and produce a score from 0 to 100 when sufficient evidence exists. |
| FR-05 | Identify mandatory rule violations, unmet targets and weighted assessment gaps. |
| FR-06 | Optimize the meal against the selected profile with a minimum acceptance target of 95/100. |
| FR-07 | Recalculate nutrients and reassess each candidate recipe using the same selected profile and version. |
| FR-08 | Preserve the original meal and document all modifications, rationale and before-and-after assessments. |
| FR-09 | Report infeasible or unresolved optimization attempts without inflating scores or relaxing mandatory constraints without explicit authorization. |
| FR-10 | Support additional nutrition profiles expressed through the supported rule model without profile-specific engine code. |
| FR-11 | Generate a standardized Meal Nutrition Profile with approved imagery and layouts from the analyzed or optimized recipe. |
| FR-12 | Support meal selection, serving adjustments, daily totals and weekly meal planning. |
| FR-13 | Aggregate planned ingredient quantities into a department-grouped grocery checklist, combining compatible units only. |
| FR-14 | Retain source provenance, revisions, confidence and estimated versus verified status. |

## 3. Initial nutrition profiles

| Stable ID (proposed) | Name | Basis |
|---|---|---|
| south-beach | South Beach | Research the original South Beach Diet and its phase-specific rules. |
| abs-diet | Abs Diet | Research the original Abs Diet and its food and meal-pattern guidance. |
| beach-abs | Beach Abs | User-defined hybrid of selected South Beach and Abs Diet principles. |

The initial profiles require source research, translation into executable rules and approval before production scoring. Beach Abs requires explicit inheritance, overrides and conflict resolution. Do not assume a simple union or average of its parents. Distinguish published dietary guidance from MNP-specific engineering thresholds, weights and operational interpretations. No nutrient targets or scoring weights are approved by this specification.

## 4. Logical domain model

The following model is a proposed implementation contract. Physical storage and schema details belong to MNP-002.

| Entity | Required information |
|---|---|
| Ingredient | Stable ID, name, food classifications, canonical quantity unit, nutrient values, allergens, grocery category and source provenance. |
| Meal / MealRevision | Stable meal ID, immutable revision ID, name, category, serving yield, ingredients with quantities and units, preparation, source and image references. |
| NutritionProfile / ProfileVersion | Stable profile ID, version, name, description, status, objectives, source references, phases, rules, criteria, targets, optimization preferences, parent version references and conflict resolutions. |
| ProfileRule | Stable rule ID, applicability (phase, meal category or plan scope), rule type, metric or food classification, operator, threshold/range, units, severity, evidence requirement and source reference. |
| AssessmentCriterion | Criterion ID, weight, scoring function identifier and parameters, required inputs, missing-data behavior and source or design rationale. |
| NutrientCalculation | Meal revision, serving basis, nutrient totals, per-ingredient contributions, data sources, calculation version and uncertainty. |
| MealAssessment | Meal revision, profile version and phase, calculation reference, engine/rubric version, criterion results, compliance status, overall score (nullable), evidence coverage and assessment status. |
| MealOptimization | Original revision and assessment, selected profile version, constraints, candidate/revised recipe, modifications, rationale, final assessment, attempt status and termination reason. |
| MealPlan / PlanEntry | Date and meal slot, selected meal revision, servings, assessment reference and optional profile selection for plan-level analysis. |
| GroceryList / GroceryItem | Plan reference, ingredient ID, aggregated compatible quantities, units, department and checklist state. |

Relationships: one meal has many revisions; a revision has many assessments; each assessment references one immutable profile version and applicable phase; an optimization links the original and revised meal assessments. A profile version references zero or more parent profile versions. Plans reference specific meal revisions rather than mutable recipe contents.

### 4.1 Profile configuration contract

A machine-readable profile must express:

- Identity, version, lifecycle status and documented sources.
- Objectives and applicability, including dietary phases where relevant.
- Preferred, limited and excluded foods using shared ingredient classifications.
- Nutrient targets with explicit units, measurement basis and scope (serving, meal, day or week).
- Mandatory constraints separated from weighted preferences.
- Criteria, normalized weights and deterministic scoring function parameters.
- Optimization preferences, substitution guidance and permitted actions.
- Missing-data policy, evidence requirements and applicability exceptions.
- For hybrids, version-pinned parent references and explicit rule overrides or conflict resolutions.

Validate required fields, supported operators and units, criterion weights, references, contradictory mandatory rules and inheritance cycles before activating a profile. Rule evaluation must not execute arbitrary code supplied by profile data. Unsupported rule types require a documented engine extension rather than silent approximation.

## 5. Analysis methodology

1. Capture the original meal. Identify ingredients, preparation, serving yield and quantities. Mark photo-derived assumptions and unknowns explicitly; request clarification when missing information materially changes the assessment.
2. Resolve nutrient data from documented sources. Preserve source identifiers, measurement basis, preparation state and verification status. Convert compatible quantities and calculate totals per serving.
3. Select the profile version and phase. Reject missing or ambiguous required selection rather than substituting an undisclosed default.
4. Apply applicable mandatory rules and weighted criteria. Distinguish meal-level evidence from daily or weekly requirements; report the latter as not evaluable in a single-meal assessment.
5. Produce criterion-level results, violations, nutrient gaps, overall score where supported and evidence confidence independently of score.

### 5.1 Scoring contract

For a complete applicable rubric, each criterion produces a score in [0, 100]. The overall score is the sum of criterion scores multiplied by normalized weights (weights sum to 1). Profiles must define applicability, approved scoring functions, rounding and treatment of missing inputs. The engine must not silently replace unavailable data with zero, assign perfect scores to unknown inputs or redistribute weights without a documented rule.

The acceptance decision uses the unrounded score and requires a score of at least 95, compliance with all applicable mandatory constraints and sufficient evidence under the profile policy. Display rounding must not convert a failing score into an apparent pass.

Keep nutritional confidence separate from numerical score. If required evidence is missing, return an incomplete or provisional assessment and identify unresolved inputs. Historical qualitative scores must remain labeled as such until reassessed under a versioned rubric. Scores from different profiles represent different evaluation rules, not directly interchangeable health measures.

## 6. Optimization methodology

### 6.1 Inputs

Original meal revision, baseline assessment, selected profile version and phase, user constraints (including allergies, dietary exclusions and available ingredients when supplied), and the minimum target score of 95/100.

### 6.2 Process

1. Establish baseline nutritional composition and profile assessment.
2. Identify mandatory violations and the criteria contributing to the score deficit.
3. Generate candidate ingredient substitutions, additions, removals, quantity changes and preparation changes using profile preferences and ingredient data.
4. Reject candidates violating food safety, allergies, mandatory profile rules or other hard user constraints. Preserve the culinary identity where practical.
5. Calculate candidate nutrient totals and apply the same profile and scoring engine.
6. Iterate within documented search limits. Prefer compliant candidates meeting the target, then minimize unnecessary changes subject to user preferences. The precise candidate ranking and search budget require engineering design.
7. Return the selected recipe, score, compliance, nutritional differences, modification rationale and confidence. Retain the original record.

### 6.3 Outcomes

| Status | Meaning |
|---|---|
| accepted | Score at least 95, mandatory constraints satisfied and evidence requirements met. |
| already-compliant | Original recipe meets the acceptance conditions; no modification required. |
| incomplete | Missing ingredients, nutrient data, phase selection or other required evidence prevents a conclusive result. |
| no-target-found | Search ended without finding an acceptable candidate. Report the best evaluated compliant candidate, if any, and the reason. |
| infeasible | Demonstrated incompatibility among mandatory constraints; explain the conflict. |

A bounded search failing to find a solution is not proof of infeasibility. The 95 threshold is the optimization objective, not a promise of a feasible solution for every possible input. Do not modify the selected profile, switch phases, relax constraints or fabricate nutrient values to reach the target. Present major departures from the original culinary identity for user review.

## 7. User experience and downstream integration

The user selects a profile, submits a meal, reviews the baseline assessment, requests optimization and reviews the resulting recipe and changes. Support reassessment under another profile without overwriting existing results. Show the profile name, version, phase where applicable, score, compliance and evidence status on each assessment.

Use approved MNP visual references and semantic theme tokens. Desktop Option B, mobile Option D and shareable landscape Option A retain their respective purposes. Generate illustrative photographs from the actual revised ingredient record. Nutritional text and figures must come from structured assessment data, not from image generation. Follow the written content and visual standards where references conflict.

Approved recipes enter the meal library and support weekly planning, serving adjustments and grocery aggregation. Daily totals use actual planned servings. Evaluate daily and weekly profile rules only with sufficient plan-level information.

## 8. Nonfunctional requirements

- Preserve the static-first React, TypeScript and Vite architecture unless a documented architectural decision changes it.
- Separate profile configuration, nutrient calculations, scoring, optimization and UI. No hardcoded South Beach, Abs Diet or Beach Abs branches in the core engines.
- Reproduce assessment results from identical normalized inputs, profile and engine versions. Record optimization search parameters and random seed if applicable.
- Validate imported records and profile configurations; preserve immutable revision history.
- Support accessible responsive layouts, keyboard operation and explicit textual status.
- Keep private plans, personal health information and credentials out of the public repository. Browser-local storage is the intended MVP planning persistence; cross-device sync remains future work.
- Assess deployment, data licensing and any external AI or nutrition-service integration before implementation. Never embed private service credentials in a static browser bundle.

## 9. Acceptance tests

| Test | Expected result |
|---|---|
| AT-01: Select two different approved profiles for one meal revision | Nutrient totals remain identical; criteria, compliance and scores reflect each profile's rules. |
| AT-02: Reassess identical versioned inputs | Identical criterion results and overall score. |
| AT-03: Optimize a meal below 95 using a fixture with a known feasible solution | Returned recipe reaches at least 95, satisfies mandatory rules and records all changes. |
| AT-04: Candidate scores 99 but contains an excluded allergen | Candidate rejected. |
| AT-05: Mandatory rule evidence is missing | Assessment incomplete or provisional; no accepted optimization. |
| AT-06: Score is 94.99 | Not accepted, regardless of display rounding. |
| AT-07: Original meal already meets acceptance conditions | Return already-compliant without unnecessary changes. |
| AT-08: Search budget expires without reaching target | Return no-target-found, with limitations and best compliant candidate if available. |
| AT-09: Add a valid fourth profile using supported rules | Select, assess and optimize without profile-specific core code changes. |
| AT-10: Hybrid contains conflicting inherited mandatory rules | Reject activation until the conflict is resolved explicitly. |
| AT-11: User changes profile version | Preserve prior assessment and create a new version-specific assessment. |
| AT-12: Plan contains multiple servings and compatible ingredient units | Nutrient totals scale with servings; grocery totals combine compatible quantities only. |
| AT-13: Render optimized MNP | Display the selected profile and structured values using the approved layout; distinguish estimates and unavailable values. |
| AT-14: Meal-level input lacks day-level context | Report daily compliance as not evaluable rather than passing or failing it. |

Use synthetic fixtures until real recipe and profile data are verified. These tests specify required behavior; none have been executed as part of this document.

## 10. Implementation dependencies and open decisions

1. MNP-001: establish reproducible tooling and tests.
2. MNP-002: implement validated profile, ingredient, meal and assessment schemas.
3. Research South Beach and Abs Diet from attributable sources; define Beach Abs inheritance and obtain approval.
4. Approve executable profile-specific rubrics, nutrient targets, confidence policies and source hierarchy before production scoring (MNP-004).
5. Design the optimization search strategy, substitution catalog and AI-assisted meal intake. Decide whether external services or backend execution are needed; no provider is selected here.
6. Implement profile selection, baseline assessment, optimization and MNP generation as explicit roadmap work; integrate with meal library, planning and grocery workflows.
7. Recover historical recipe records and reassess them rather than importing unverified scores as production results (MNP-003).
8. Validate with reproducible fixtures, realistic recipes, boundary cases and accessibility checks before release.

This specification records the confirmed product direction. Research-backed profile definitions, final schema, scoring calibration, execution architecture and implementation remain separate deliverables.
