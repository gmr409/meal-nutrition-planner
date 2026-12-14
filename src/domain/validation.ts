import {
  assessmentSchema, classificationSchema, dailyTargetsSchema, historicalArchiveSchema,
  ingredientSchema, planSchema, profileParametersSchema, recipeSchema, scoringClassSchema,
  type MealClassification, type MealPlan, type PlannedMeal,
} from './contracts';
import { z } from 'zod';

export const defaultClassifications: MealClassification[] = [
  ['breakfast', 'breakfast'], ['lunch', 'lunch'], ['dinner', 'dinner'], ['snack', 'snack'],
  ['pre-workout', 'snack'], ['post-workout', 'snack'], ['custom', null],
].map(([id, mapping]) => classificationSchema.parse({ id, label: id, version: '1.0', defaultScoringClassId: mapping, active: true }));

export function resolveClassification(occasionId: string, selected: unknown, classifications = defaultClassifications) {
  const occasion = classifications.find(c => c.id === occasionId && c.active);
  if (!occasion) return { status: 'INCOMPLETE' as const, scoringClassId: null };
  if (selected !== null && selected !== undefined && !scoringClassSchema.safeParse(selected).success) return { status: 'INVALID_INPUT' as const, scoringClassId: null };
  const scoringClassId = selected == null ? occasion.defaultScoringClassId : scoringClassSchema.parse(selected);
  return { status: scoringClassId === null ? 'INCOMPLETE' as const : 'COMPLETE' as const, scoringClassId };
}

// Parameter definitions are supplied explicitly; this resolves context without calculating a score.
export function resolveScoringContext(occasionId: string, selected: unknown, profileId: string, profileVersion: string, parameters: unknown[], classifications = defaultClassifications) {
  const mapping = resolveClassification(occasionId, selected, classifications);
  if (mapping.status !== 'COMPLETE') return { ...mapping, parameters: null };
  const catalog = z.array(profileParametersSchema).parse(parameters);
  const matches = catalog.filter(p => p.profileId === profileId && p.profileVersion === profileVersion && p.scoringClassId === mapping.scoringClassId);
  if (matches.length !== 1) return { status: 'INVALID_INPUT' as const, scoringClassId: mapping.scoringClassId, parameters: null };
  return { ...mapping, parameters: matches[0] };
}

export function orderedEntries(entries: PlannedMeal[]) {
  return [...entries].sort((a, b) => a.sequence - b.sequence || a.id.localeCompare(b.id));
}

export const catalogSchema = z.strictObject({
  recipes: z.array(recipeSchema), historicalArchives: z.array(historicalArchiveSchema),
  ingredients: z.array(ingredientSchema), assessments: z.array(assessmentSchema),
  classifications: z.array(classificationSchema), parameters: z.array(profileParametersSchema),
  dailyTargets: z.array(dailyTargetsSchema), plans: z.array(planSchema),
});
export type Catalog = z.infer<typeof catalogSchema>;
export function validateCatalog(input: unknown, assetExists: (path: string) => boolean = () => false) {
  const catalog = catalogSchema.parse(input);
  const errors: string[] = []; const readiness: string[] = [];
  function unique(ids: string[], kind: string) {
    const seen = new Set<string>();
    for (const id of ids) { if (seen.has(id)) errors.push(`Duplicate ${kind}: ${id}`); seen.add(id); }
  }
  unique(catalog.recipes.map(r => r.id), 'recipe');
  unique(catalog.ingredients.map(i => i.id), 'ingredient');
  unique(catalog.historicalArchives.map(a => a.recipeId), 'historical archive');
  unique(catalog.classifications.map(c => `${c.id}@${c.version}`), 'classification');
  // A catalog uses one active classification version per occasion.
  unique(catalog.classifications.filter(c => c.active).map(c => c.id), 'active classification');
  unique(catalog.plans.map(p => p.id), 'plan');
  unique(catalog.parameters.map(p => `${p.profileId}@${p.profileVersion}/${p.scoringClassId}`), 'profile context');
  unique(catalog.dailyTargets.map(t => `${t.id}@${t.version}`), 'target version');
  const archived = catalog.historicalArchives.flatMap(a => a.assessments.map(x => ({ ...x, recipeId: a.recipeId })));
  unique([...archived, ...catalog.assessments].map(a => a.id), 'assessment');
  const revision = (recipeId: string, revisionId: string) => catalog.recipes.find(r => r.id === recipeId)?.revisions.find(r => r.id === revisionId);
  for (const r of catalog.recipes) {
    unique(r.revisions.map(v => v.id), `revision in ${r.id}`);
    for (const v of r.revisions) {
      const key = `${r.id}/${v.id}`;
      let parent: string | null = v.id; const seen = new Set<string>();
      while (parent !== null) {
        if (seen.has(parent)) { errors.push(`Parent cycle: ${key}`); break; }
        seen.add(parent);
        const next = r.revisions.find(x => x.id === parent);
        if (!next) { errors.push(`Dangling parent: ${key}/${parent}`); break; }
        parent = next.parentRevisionId;
      }
      if (v.servings === null) readiness.push(`${key}: unknown yield`);
      if (v.preparation === null) readiness.push(`${key}: unknown preparation`);
      for (const line of v.ingredients) {
        const ingredient = catalog.ingredients.find(i => i.id === line.ingredientId);
        if (!ingredient) {
          const message = `${key}: unresolved ingredient ${line.ingredientId}`;
          if (r.migrationStatus === 'reviewed' || v.status === 'reviewed') errors.push(message); else readiness.push(message);
        } else {
          if (ingredient.preparationState === null) readiness.push(`${key}/${ingredient.id}: unknown preparation state`);
          for (const n of ingredient.nutrients) if (n.value === null) readiness.push(`${key}/${ingredient.id}: unknown ${n.metric}`);
        }
        if (line.quantity.amount === null || line.quantity.edibleGrams === null) readiness.push(`${key}/${line.ingredientId}: unresolved quantity or edible mass`);
      }
      for (const asset of v.assets) {
        if (asset.status === 'stored') {
          const expected = `/assets/meals/${r.id}/`;
          if (!asset.path?.startsWith(expected) || asset.path.includes('\\') || asset.path.split('/').some(s => s === '..' || s === '.') || !asset.altText || !assetExists(asset.path)) errors.push(`Invalid published asset: ${key}`);
        } else if (asset.path !== null) errors.push(`Unpublished asset must have null path: ${key}`);
      }
      for (const ref of v.assessmentRefs) {
        if (!archived.some(a => a.id === ref && a.recipeId === r.id && a.revisionId === v.id) && !catalog.assessments.some(a => a.id === ref && a.recipe.recipeId === r.id && a.recipe.revisionId === v.id)) errors.push(`Dangling assessment: ${key}/${ref}`);
      }
    }
  }
  for (const a of archived) if (!revision(a.recipeId, a.revisionId)) errors.push(`Dangling historical revision: ${a.id}`);
  for (const a of catalog.assessments) {
    if (!revision(a.recipe.recipeId, a.recipe.revisionId)) errors.push(`Dangling assessed revision: ${a.id}`);
    if (!catalog.parameters.some(p => JSON.stringify(p) === JSON.stringify(a.resolvedParameters))) errors.push(`Unregistered parameter snapshot: ${a.id}`);
  }
  for (const p of catalog.plans) {
    if (p.dailyTargetRef && !catalog.dailyTargets.some(t => t.id === p.dailyTargetRef?.id && t.version === p.dailyTargetRef.version)) errors.push(`Dangling daily targets: ${p.id}`);
    for (const day of p.days) for (const e of day.entries) {
      if (!revision(e.recipe.recipeId, e.recipe.revisionId)) errors.push(`Dangling planned revision: ${e.id}`);
      const mapping = resolveClassification(e.occasionId, e.scoringClassId, catalog.classifications);
      if (mapping.status === 'INVALID_INPUT') errors.push(`Invalid classification: ${e.id}`);
      if (mapping.status === 'INCOMPLETE') readiness.push(`Incomplete classification: ${e.id}`);
      if (e.assessmentId) {
        const a = catalog.assessments.find(a => a.id === e.assessmentId);
        if (!a || a.recipe.recipeId !== e.recipe.recipeId || a.recipe.revisionId !== e.recipe.revisionId || a.servingMultiplier !== e.servingMultiplier || a.scoringClassId !== mapping.scoringClassId) errors.push(`Assessment needs reassessment or reference repair: ${e.id}`);
      }
    }
  }
  return { catalog, errors, readiness };
}

export function normalizePlan(input: unknown): MealPlan {
  const plan = planSchema.parse(input);
  return { ...plan, days: [...plan.days].sort((a, b) => a.date.localeCompare(b.date)).map(d => ({ ...d, entries: orderedEntries(d.entries) })) };
}

// Call before accepting catalog edits. Existing revision bodies cannot be rewritten or deleted.
export function assertImmutableRevisions(previous: unknown[], next: unknown[]) {
  const oldRecipes = z.array(recipeSchema).parse(previous);
  const newRecipes = z.array(recipeSchema).parse(next);
  for (const recipe of oldRecipes) for (const revision of recipe.revisions) {
    const current = newRecipes.find(r => r.id === recipe.id)?.revisions.find(r => r.id === revision.id);
    if (!current || JSON.stringify(current) !== JSON.stringify(revision)) throw new Error(`Immutable revision changed: ${recipe.id}/${revision.id}`);
  }
}
