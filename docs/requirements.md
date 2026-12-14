# Requirements

1. Search and filter a meal library; provide a permanent page for every meal and its MNP.
2. Plan a variable number of meals across each day of a week, including repeated or custom occasions, adjust servings and display daily nutrient totals.
3. Aggregate planned ingredients into a department-grouped grocery checklist.
4. Preserve source provenance, recipe revisions and estimated versus verified values.
5. Support responsive desktop and mobile layouts and keyboard navigation.
6. Keep private planning data out of the public repository.

## Migration gate
Recover the original five-day plan and Master Nutritional Grocery List v3.0 before claiming complete coverage. Do not invent missing recipes or scores.

## Approved nutrition engine requirements

Select a versioned nutrition profile (Abs Diet, South Beach or Beach Abs) before scoring. Calculate reproducible per-serving nutrients, criterion points, deductions, score intervals and provenance. Optimize against the same selected profile with a minimum unrounded score of 95 and explicit feasibility and search-limit outcomes. See [evaluation](standards/meal-evaluation-methodology.md) and [optimization](standards/meal-optimization-methodology.md). Numeric rules were approved on December 13, 2026. See [MNP v2.1](standards/mnp-v2.1.md).

## Flexible planning extension

See [classification and planning extension](standards/meal-classification-and-planning.md) for the approved v2.1 scoring parameters, data contract and acceptance scenarios. Apply the approved versioned parameters.

## Recipe management

Store curated recipes and immutable revisions independently from meal plans; support reuse across plans and profile-specific assessments. The initial repository storage contract is documented in [recipe storage](recipe-storage.md). Maintain ingredient quantities, source provenance, asset references and explicit unknown values. Dynamic in-app editing and cross-device persistence remain future work.
