// Synthetic contracts only. No historical recipe or nutrient claims.
import { ingredientSchema, recipeSchema, profileParametersSchema, assessmentSchema, type MealPlan } from '../../src/domain/contracts';
import { defaultClassifications, type Catalog } from '../../src/domain/validation';
export const source = { sourceId: 'synthetic', sourceVersion: '1', dataType: 'synthetic-test', retrievedOn: '2026-12-14', reference: 'Synthetic test fixture, not a food source' };
export const ingredient = ingredientSchema.parse({ id: 'synthetic-oats', name: 'Synthetic ingredient', version: '1', canonicalUnit: 'g', groceryCategory: 'test', preparationState: 'raw', basis: { amount: 100, unit: 'g' }, nutrients: [{ metric: 'proteinG', unit: 'g', value: null, status: 'unknown', source: null, genericSubstitution: false }], provenance: source, conversions: [], classification: { version: 'synthetic-1', eligibleProtein: null, qualifyingCarbohydrate: null, discretionary: null, powerGroup: null } });
export const recipe = recipeSchema.parse({ schemaVersion: '1.0', id: 'synthetic-recipe', name: 'Synthetic test only', categoryIds: ['breakfast'], migrationStatus: 'reviewed', revisions: [{ id: 'r1', parentRevisionId: null, kind: 'original', servings: 1, ingredients: [{ ingredientId: ingredient.id, name: ingredient.name, quantity: { amount: 40, unit: 'g', edibleGrams: 40, status: 'measured' }, sourceStatus: 'confirmed' }], preparation: [], preparationMinutes: 0, assessmentRefs: [], assets: [], provenance: 'Synthetic fixture', status: 'reviewed' }] });
export function plan(count = 7): MealPlan {
  return { id: 'synthetic-plan', startDate: '2026-12-14', endDate: '2026-12-20', dailyTargetRef: null, days: [{ id: 'day-1', date: '2026-12-14', entries: Array.from({ length: count }, (_, sequence) => ({ id: `entry-${sequence}`, dayId: 'day-1', sequence, occasionId: 'snack', scoringClassId: 'snack', recipe: { recipeId: recipe.id, revisionId: 'r1' }, servingMultiplier: 1 })) }] };
}
export function catalog(): Catalog {
  return { recipes: [structuredClone(recipe)], ingredients: [structuredClone(ingredient)], historicalArchives: [], assessments: [], classifications: structuredClone(defaultClassifications), parameters: [], dailyTargets: [], plans: [plan()] };
}

export const parameters = profileParametersSchema.parse({
  profileId: 'beach-abs', profileVersion: '1.1', scoringClassId: 'snack', parameterVersion: '1.0',
  energyBand: [100, 250], proteinFloorG: 12, fiberFloorG: 3, unsaturatedRatioFloor: 0.7,
  saturatedFatCapG: 2, sodiumCapMg: 250, addedSugarCapG: 2.5, powerGroupTarget: 2,
  weights: [20, 20, 15, 15, 10, 10, 5, 5], provenance: source,
  micronutrientTargets: Object.entries({ calciumMg: 130, ironMg: 1.8, potassiumMg: 470, magnesiumMg: 42, vitaminCMg: 9, vitaminDMcg: 2, vitaminB12Mcg: 0.24, folateMcgDfe: 40 }).map(([metric, value]) => ({ metric, value, unit: metric === 'folateMcgDfe' ? 'mcg-DFE' : metric.includes('Mcg') ? 'mcg' : 'mg', status: 'estimated', source, genericSubstitution: false })),
});
export const assessment = assessmentSchema.parse({
  id: 'synthetic-assessment', recipe: { recipeId: recipe.id, revisionId: 'r1' }, servingMultiplier: 1,
  profileId: 'beach-abs', profileVersion: '1.1', evaluationVersion: '2.1', scoringClassId: 'snack', parameterVersion: '1.0',
  resolvedParameters: parameters,
  criteria: ['energy', 'protein', 'fiber', 'carbohydrate', 'fat', 'micronutrients', 'sodium-sugar', 'processing'].map((id, i) => ({ id, factor: 1, weight: parameters.weights[i], points: parameters.weights[i], deduction: 0 })),
  score: 100, interval: [100, 100], status: 'COMPLETE', evidenceStatus: 'estimated', provenance: [source],
});
