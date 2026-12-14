import { z } from 'zod';

export const idSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1);
const positive = z.number().finite().positive();
const nonnegative = z.number().finite().nonnegative();
export const dateSchema = z.iso.date();
export const unitSchema = z.enum(['g', 'kg', 'mg', 'ml', 'l', 'cup', 'tbsp', 'tsp', 'each', 'medium']);
export const nutrientUnits = {
  energyKcal: 'kcal', proteinG: 'g', carbohydratesG: 'g', totalFatG: 'g',
  saturatedFatG: 'g', monounsaturatedFatG: 'g', polyunsaturatedFatG: 'g',
  fiberG: 'g', totalSugarG: 'g', addedSugarG: 'g', sodiumMg: 'mg', omega3G: 'g',
  calciumMg: 'mg', ironMg: 'mg', potassiumMg: 'mg', magnesiumMg: 'mg',
  vitaminCMg: 'mg', vitaminDMcg: 'mcg', vitaminB12Mcg: 'mcg', folateMcgDfe: 'mcg-DFE',
} as const;
export const nutrientIdSchema = z.enum(Object.keys(nutrientUnits) as [keyof typeof nutrientUnits, ...(keyof typeof nutrientUnits)[]]);
export const provenanceSchema = z.strictObject({
  sourceId: text, sourceVersion: text, dataType: text, retrievedOn: dateSchema,
  reference: text, note: text.optional(),
});
export const nutrientSchema = z.strictObject({
  metric: nutrientIdSchema, unit: z.enum(['kcal', 'g', 'mg', 'mcg', 'mcg-DFE']),
  value: nonnegative.nullable(), status: z.enum(['estimated', 'source-reported', 'verified', 'unknown']),
  source: provenanceSchema.nullable(), genericSubstitution: z.boolean(),
}).superRefine((n, ctx) => {
  if ((n.status === 'unknown') !== (n.value === null)) ctx.addIssue({ code: 'custom', message: 'Unknown status requires null; known status requires a value' });
  if (n.value !== null && n.source === null) ctx.addIssue({ code: 'custom', message: 'Known values require provenance' });
  if (n.unit !== nutrientUnits[n.metric]) ctx.addIssue({ code: 'custom', message: 'Incorrect nutrient unit' });
});
export const quantitySchema = z.strictObject({
  amount: positive.nullable(), unit: unitSchema, edibleGrams: positive.nullable(),
  status: z.enum(['estimated', 'source-reported', 'measured', 'unknown']), note: text.optional(),
});
export const ingredientSchema = z.strictObject({
  id: idSchema, name: text, version: text, canonicalUnit: unitSchema, groceryCategory: text,
  preparationState: text.nullable(),
  basis: z.strictObject({ amount: positive, unit: z.literal('g') }),
  nutrients: z.array(nutrientSchema), provenance: provenanceSchema.nullable(),
  conversions: z.array(z.strictObject({ unit: unitSchema, edibleGramsPerUnit: positive, source: provenanceSchema })),
  classification: z.strictObject({ version: text, eligibleProtein: z.boolean().nullable(), qualifyingCarbohydrate: z.boolean().nullable(), discretionary: z.boolean().nullable(), powerGroup: text.nullable() }),
}).superRefine((i, ctx) => {
  if (new Set(i.nutrients.map(n => n.metric)).size !== i.nutrients.length) ctx.addIssue({ code: 'custom', message: 'Duplicate nutrient metric' });
  if (new Set(i.conversions.map(c => c.unit)).size !== i.conversions.length) ctx.addIssue({ code: 'custom', message: 'Duplicate conversion unit' });
  const grams = (metric: string) => i.nutrients.find(n => n.metric === metric)?.value;
  const tolerance = 0.5 * i.basis.amount / 100;
  for (const n of i.nutrients) if (n.unit === 'g' && n.value !== null && n.value > i.basis.amount + tolerance) ctx.addIssue({ code: 'custom', message: 'Nutrient mass exceeds basis and rounding tolerance' });
  for (const [part, whole] of [['saturatedFatG', 'totalFatG'], ['totalSugarG', 'carbohydratesG'], ['addedSugarG', 'totalSugarG'], ['fiberG', 'carbohydratesG']]) {
    const a = grams(part); const b = grams(whole);
    if (a != null && b != null && a > b + tolerance) ctx.addIssue({ code: 'custom', message: 'Impossible nutrient fraction' });
  }
  const mono = grams('monounsaturatedFatG'); const poly = grams('polyunsaturatedFatG'); const fat = grams('totalFatG');
  if (mono != null && poly != null && fat != null && mono + poly > fat + tolerance) ctx.addIssue({ code: 'custom', message: 'Unsaturated fat exceeds total fat' });
});
export const recipeRevisionSchema = z.strictObject({
  id: idSchema, parentRevisionId: idSchema.nullable(), kind: z.enum(['original', 'optimized', 'edited']),
  servings: positive.nullable(), ingredients: z.array(z.strictObject({
    ingredientId: idSchema, name: text, quantity: quantitySchema,
    sourceStatus: z.enum(['photo-inferred', 'historical-proposal', 'confirmed']), note: text.optional(),
  })).min(1),
  preparation: z.array(text).nullable(), preparationMinutes: nonnegative.nullable(),
  assessmentRefs: z.array(idSchema), assets: z.array(z.strictObject({
    role: z.enum(['original-reference', 'optimized-illustration', 'mnp-infographic']),
    path: text.nullable(), status: z.enum(['pending', 'stored', 'excluded']), provenance: text, altText: text.optional(),
  })), provenance: text, status: z.enum(['provisional', 'reviewed']), changes: z.array(text).optional(),
});
export const recipeSchema = z.strictObject({
  schemaVersion: z.literal('1.0'), id: idSchema, name: text, categoryIds: z.array(idSchema).min(1),
  migrationStatus: z.enum(['provisional', 'reviewed']), notes: z.array(text).optional(), revisions: z.array(recipeRevisionSchema).min(1),
}).superRefine((r, ctx) => {
  if (new Set(r.categoryIds).size !== r.categoryIds.length) ctx.addIssue({ code: 'custom', message: 'Duplicate category' });
});
export const historicalArchiveSchema = z.strictObject({
  schemaVersion: z.literal('1.0'), recipeId: idSchema, assessments: z.array(z.strictObject({
    id: idSchema, revisionId: idSchema, profileId: text.nullable(), profileVersion: text.nullable(),
    evaluationVersion: text.nullable(), scoringClassId: text.nullable(), parameterVersion: text.nullable(),
    status: z.literal('historical-provisional'), score: z.null(), historicalScore: nonnegative.max(100).nullable(),
    nutrients: z.record(text, nonnegative.nullable()), provenance: text,
  })).min(1),
});
export const scoringClassSchema = z.enum(['breakfast', 'lunch', 'dinner', 'snack']);
export const classificationSchema = z.strictObject({
  id: idSchema, label: text, version: text, defaultScoringClassId: scoringClassSchema.nullable(), active: z.boolean(),
});
export const profileParametersSchema = z.strictObject({
  profileId: z.enum(['south-beach', 'abs-diet', 'beach-abs']), profileVersion: text,
  scoringClassId: scoringClassSchema, parameterVersion: text,
  energyBand: z.tuple([positive, positive]), proteinFloorG: positive, fiberFloorG: positive,
  unsaturatedRatioFloor: positive.max(1), saturatedFatCapG: positive, sodiumCapMg: positive, addedSugarCapG: positive,
  micronutrientTargets: z.array(nutrientSchema).length(8), powerGroupTarget: positive.nullable(),
  weights: z.tuple([nonnegative, nonnegative, nonnegative, nonnegative, nonnegative, nonnegative, nonnegative, nonnegative]),
  provenance: provenanceSchema,
}).superRefine((p, ctx) => {
  if (p.energyBand[0] > p.energyBand[1]) ctx.addIssue({ code: 'custom', message: 'Reversed energy band' });
  if (p.weights.reduce((a, b) => a + b, 0) !== 100) ctx.addIssue({ code: 'custom', message: 'Weights must total 100' });
  const metrics = ['calciumMg', 'ironMg', 'potassiumMg', 'magnesiumMg', 'vitaminCMg', 'vitaminDMcg', 'vitaminB12Mcg', 'folateMcgDfe'];
  if (metrics.some(m => !p.micronutrientTargets.some(n => n.metric === m && n.value !== null && n.value > 0))) ctx.addIssue({ code: 'custom', message: 'All eight known positive micronutrient targets required' });
});
export const recipeRefSchema = z.strictObject({ recipeId: idSchema, revisionId: idSchema });
export const assessmentSchema = z.strictObject({
  id: idSchema, recipe: recipeRefSchema, servingMultiplier: positive,
  profileId: z.enum(['south-beach', 'abs-diet', 'beach-abs']), profileVersion: text,
  evaluationVersion: text, scoringClassId: scoringClassSchema, parameterVersion: text,
  resolvedParameters: profileParametersSchema,
  criteria: z.array(z.strictObject({ id: z.enum(['energy', 'protein', 'fiber', 'carbohydrate', 'fat', 'micronutrients', 'sodium-sugar', 'processing']), factor: nonnegative.max(1).nullable(), weight: nonnegative, points: nonnegative.nullable(), deduction: nonnegative.nullable() })).length(8),
  score: nonnegative.max(100).nullable(), interval: z.tuple([nonnegative.max(100), nonnegative.max(100)]),
  status: z.enum(['COMPLETE', 'INCOMPLETE']), evidenceStatus: z.enum(['estimated', 'source-reported', 'verified', 'unknown']),
  provenance: z.array(provenanceSchema).min(1),
}).superRefine((a, ctx) => {
  const p = a.resolvedParameters;
  if (a.profileId !== p.profileId || a.profileVersion !== p.profileVersion || a.scoringClassId !== p.scoringClassId || a.parameterVersion !== p.parameterVersion) ctx.addIssue({ code: 'custom', message: 'Assessment context differs from parameter snapshot' });
  if (new Set(a.criteria.map(c => c.id)).size !== 8) ctx.addIssue({ code: 'custom', message: 'Eight distinct criteria required' });
  if (a.criteria.reduce((s, c) => s + c.weight, 0) !== 100) ctx.addIssue({ code: 'custom', message: 'Criterion weights must total 100' });
  if ((a.status === 'INCOMPLETE') !== (a.score === null)) ctx.addIssue({ code: 'custom', message: 'Incomplete assessments cannot have a score' });
  if (a.interval[0] > a.interval[1]) ctx.addIssue({ code: 'custom', message: 'Reversed interval' });
  if (a.status === 'COMPLETE' && a.criteria.some(c => c.factor === null || c.points === null || c.deduction === null)) ctx.addIssue({ code: 'custom', message: 'Complete assessment has missing criterion' });
  const order = ['energy', 'protein', 'fiber', 'carbohydrate', 'fat', 'micronutrients', 'sodium-sugar', 'processing'];
  let known = 0; let missing = 0;
  a.criteria.forEach((c, index) => {
    if (c.id !== order[index] || c.weight !== p.weights[index]) ctx.addIssue({ code: 'custom', message: 'Criterion order or weight differs from parameters' });
    if (c.factor === null) {
      missing += c.weight;
      if (c.points !== null || c.deduction !== null) ctx.addIssue({ code: 'custom', message: 'Unknown factors require null points and deductions' });
    } else {
      const points = c.weight * c.factor;
      known += points;
      if (c.points === null || c.deduction === null || Math.abs(c.points - points) > 1e-9 || Math.abs(c.deduction - (c.weight - points)) > 1e-9) ctx.addIssue({ code: 'custom', message: 'Criterion arithmetic is inconsistent' });
    }
  });
  if (Math.abs(a.interval[0] - known) > 1e-9 || Math.abs(a.interval[1] - known - missing) > 1e-9) ctx.addIssue({ code: 'custom', message: 'Interval must preserve known points and missing weights' });
  if (a.score !== null && Math.abs(a.score - known) > 1e-9) ctx.addIssue({ code: 'custom', message: 'Score differs from criterion points' });
  if (missing > 0 && a.status !== 'INCOMPLETE') ctx.addIssue({ code: 'custom', message: 'Missing factors cannot produce a complete score' });
});
export const plannedMealSchema = z.strictObject({
  id: idSchema, dayId: idSchema, sequence: z.number().int().nonnegative(), localTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).optional(),
  occasionId: idSchema, scoringClassId: scoringClassSchema.nullable(), recipe: recipeRefSchema,
  servingMultiplier: positive, assessmentId: idSchema.optional(),
});
export const dailyTargetsSchema = z.strictObject({
  id: idSchema, version: text, startDate: dateSchema, endDate: dateSchema,
  targets: z.array(z.strictObject({ metric: nutrientIdSchema, unit: text, lower: nonnegative.nullable(), upper: nonnegative.nullable(), provenance: provenanceSchema })).min(1),
}).superRefine((t, ctx) => {
  if (t.startDate > t.endDate) ctx.addIssue({ code: 'custom', message: 'Reversed target date range' });
  if (new Set(t.targets.map(x => x.metric)).size !== t.targets.length) ctx.addIssue({ code: 'custom', message: 'Duplicate target metric' });
  for (const x of t.targets) if (x.unit !== nutrientUnits[x.metric] || (x.lower === null && x.upper === null) || (x.lower !== null && x.upper !== null && x.lower > x.upper)) ctx.addIssue({ code: 'custom', message: 'Invalid target bounds or unit' });
});
export const planSchema = z.strictObject({
  id: idSchema, startDate: dateSchema, endDate: dateSchema,
  dailyTargetRef: z.strictObject({ id: idSchema, version: text }).nullable(),
  days: z.array(z.strictObject({ id: idSchema, date: dateSchema, entries: z.array(plannedMealSchema) })),
}).superRefine((p, ctx) => {
  if (p.startDate > p.endDate) ctx.addIssue({ code: 'custom', message: 'Reversed plan date range' });
  const ids = new Set<string>(p.days.map(d => d.id)); const dates = new Set<string>();
  if (ids.size !== p.days.length) ctx.addIssue({ code: 'custom', message: 'Duplicate day ID' });
  for (const d of p.days) {
    if (dates.has(d.date) || d.date < p.startDate || d.date > p.endDate) ctx.addIssue({ code: 'custom', message: 'Duplicate or out-of-range day' });
    dates.add(d.date);
    const sequences = new Set<number>();
    for (const e of d.entries) {
      if (ids.has(e.id) || sequences.has(e.sequence) || e.dayId !== d.id) ctx.addIssue({ code: 'custom', message: 'Duplicate entry/sequence or mismatched day' });
      ids.add(e.id); sequences.add(e.sequence);
    }
  }
});
export type Ingredient = z.infer<typeof ingredientSchema>;
export type Nutrient = z.infer<typeof nutrientSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
export type RecipeRevision = z.infer<typeof recipeRevisionSchema>;
export type HistoricalArchive = z.infer<typeof historicalArchiveSchema>;
export type MealClassification = z.infer<typeof classificationSchema>;
export type ProfileClassParameters = z.infer<typeof profileParametersSchema>;
export type MealAssessment = z.infer<typeof assessmentSchema>;
export type MealPlan = z.infer<typeof planSchema>;
export type PlannedMeal = z.infer<typeof plannedMealSchema>;
export type DailyTargets = z.infer<typeof dailyTargetsSchema>;
