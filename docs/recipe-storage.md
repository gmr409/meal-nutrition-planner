# Recipe storage bootstrap v1.0

Repository-based curated storage for the static MVP. See [recipe library](../data/recipes/README.md), [recipe schema](../schemas/recipe.schema.json), [assessment archive](../data/assessments/README.md) and [MNP v2.1](standards/mnp-v2.1.md). Recipe IDs identify recipes independently of categories. Immutable revisions retain original and optimized forms; assessments reference exact revisions. Plans reference recipe revisions and serving multipliers. Images live in public/assets/meals/{recipe-id}; store provenance and alt text and link only committed assets. Keep private plan data local. No database or hosting change is implied.

## Migration status

Mixed Berry, Fig & Greek Yogurt Protein Bowl: original photo-inferred revision and historical optimization proposal migrated. Historical scores 89 and 97 and optimized nutrient estimates retained in a separate archive. Profile version, ingredient nutrient sources, household conversions, preparation instructions and current score remain unresolved. Original reference is a third-party screenshot, redistribution rights unverified. Optimized illustration recovered but binary publication pending. Earlier infographics are historical and not authoritative. Check overlap with provisional blueberry/banana bowl inventory record. No claim of complete historical migration or v2.1 compliance.

## Validation gates

`npm run validate:data` checks both bootstrap JSON Schemas and typed runtime contracts, unique IDs, acyclic parent references, assessment references and published asset paths. It runs before production builds. Provisional unresolved ingredient references and edible masses produce readiness diagnostics; reviewed records with unresolved ingredient references fail validation. Reconcile sourced ingredients and complete readiness before evaluation. Current assessments require an explicit versioned profile and scoring class. Existing recipe and archive JSON remain unchanged. Engine calculations and their acceptance tests remain pending. See [domain contracts](domain-contracts.md) for compatibility and limitations.
