import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { assessmentSchema, dailyTargetsSchema, idSchema, ingredientSchema, nutrientSchema, planSchema, quantitySchema, recipeSchema } from '../src/domain/contracts';
import { assertImmutableRevisions, defaultClassifications, normalizePlan, resolveClassification, resolveScoringContext, validateCatalog } from '../src/domain/validation';
import { combineQuantities, resolveEdibleGrams } from '../src/domain/units';
import { assessment, catalog, ingredient, parameters, plan, recipe, source } from './fixtures/synthetic';

describe('domain boundaries', () => {
  it('accepts valid synthetic records without certifying unknown nutrients', () => {
    expect(validateCatalog(catalog()).errors).toEqual([]);
    expect(ingredient.nutrients[0].value).toBeNull();
    expect(ingredient.nutrients[0].status).toBe('unknown');
  });
  it.each(['', 'Bad ID', 'a/b'])('rejects invalid ID %s', id => expect(idSchema.safeParse(id).success).toBe(false));
  it.each([0, -1, Infinity, -Infinity, NaN])('rejects invalid quantities and servings %s', amount => {
    expect(quantitySchema.safeParse({ amount, unit: 'g', edibleGrams: null, status: 'estimated' }).success).toBe(false);
    const p = plan(); p.days[0].entries[0].servingMultiplier = amount;
    expect(planSchema.safeParse(p).success).toBe(false);
    const r = structuredClone(recipe); r.revisions[0].servings = amount;
    expect(recipeSchema.safeParse(r).success).toBe(false);
  });
  it('rejects omitted IDs, unknown units and unsupported nutrient units', () => {
    expect(recipeSchema.safeParse({ ...recipe, id: undefined }).success).toBe(false);
    expect(quantitySchema.safeParse({ amount: 1, unit: 'handful', edibleGrams: null, status: 'estimated' }).success).toBe(false);
    expect(nutrientSchema.safeParse({ ...ingredient.nutrients[0], unit: 'mg' }).success).toBe(false);
  });
  it('requires known nutrient provenance and consistent unknown status', () => {
    const n = ingredient.nutrients[0];
    expect(nutrientSchema.safeParse({ ...n, value: 10 }).success).toBe(false);
    expect(nutrientSchema.safeParse({ ...n, value: 10, status: 'estimated' }).success).toBe(false);
    expect(nutrientSchema.parse({ ...n, value: 10, status: 'estimated', source }).status).toBe('estimated');
  });
  it('rejects impossible nutrient fractions beyond approved source-rounding tolerance', () => {
    const n = (metric: string, value: number) => ({ metric, value, unit: 'g', status: 'source-reported', source, genericSubstitution: false });
    expect(ingredientSchema.safeParse({ ...ingredient, nutrients: [n('totalFatG', 10), n('saturatedFatG', 11)] }).success).toBe(false);
    expect(ingredientSchema.safeParse({ ...ingredient, nutrients: [n('totalFatG', 10), n('saturatedFatG', 10.5)] }).success).toBe(true);
    expect(ingredientSchema.safeParse({ ...ingredient, nutrients: [n('proteinG', 101)] }).success).toBe(false);
  });
  it('rejects duplicate recipes/revisions, dangling parents and cycles', () => {
    const c = catalog(); c.recipes.push(structuredClone(recipe));
    expect(validateCatalog(c).errors.join()).toContain('Duplicate recipe');
    c.recipes.pop(); c.recipes[0].revisions.push(structuredClone(recipe.revisions[0]));
    expect(validateCatalog(c).errors.join()).toContain('Duplicate revision');
    c.recipes[0].revisions.pop(); c.recipes[0].revisions[0].parentRevisionId = 'missing';
    expect(validateCatalog(c).errors.join()).toContain('Dangling parent');
    c.recipes[0].revisions[0].parentRevisionId = 'r1';
    expect(validateCatalog(c).errors.join()).toContain('Parent cycle');
  });
  it('checks ingredient, plan, target and assessment references', () => {
    const c = catalog(); c.ingredients = [];
    expect(validateCatalog(c).errors.join()).toContain('unresolved ingredient');
    c.plans[0].days[0].entries[0].recipe.revisionId = 'missing';
    c.plans[0].days[0].entries[1].assessmentId = 'missing';
    c.plans[0].dailyTargetRef = { id: 'missing', version: '1' };
    expect(validateCatalog(c).errors.join()).toContain('Dangling planned revision');
    expect(validateCatalog(c).errors.join()).toContain('reassessment');
    expect(validateCatalog(c).errors.join()).toContain('Dangling daily targets');
  });
  it('checks published assets and requires alt text', () => {
    const c = catalog(); c.recipes[0].revisions[0].assets.push({ role: 'optimized-illustration', path: '/assets/meals/synthetic-recipe/test.png', status: 'stored', provenance: 'Synthetic', altText: 'Synthetic image' });
    expect(validateCatalog(c).errors.join()).toContain('Invalid published asset');
    expect(validateCatalog(c, () => true).errors).toEqual([]);
    c.recipes[0].revisions[0].assets[0].path = '/assets/meals/synthetic-recipe/../private.png';
    expect(validateCatalog(c, () => true).errors.join()).toContain('Invalid published asset');
  });
});

describe('classification and flexible planning', () => {
  it('implements default occasions, explicit overrides and incomplete custom mapping (CL-06)', () => {
    for (const occasion of ['snack', 'pre-workout', 'post-workout']) expect(resolveClassification(occasion, null).scoringClassId).toBe('snack');
    expect(resolveClassification('custom', null).status).toBe('INCOMPLETE');
    expect(resolveClassification('unknown', null).status).toBe('INCOMPLETE');
    expect(resolveClassification('custom', 'lunch').scoringClassId).toBe('lunch');
    expect(resolveClassification('post-workout', 'dinner').scoringClassId).toBe('dinner');
    expect(resolveClassification('custom', 'invalid').status).toBe('INVALID_INPUT');
    expect(resolveScoringContext('snack', null, 'unknown', '1', []).status).toBe('INVALID_INPUT');
  });
  it('retains repeated recipes, occasions, seven entries and sequence independent of time', () => {
    const p = plan(); p.days[0].entries.reverse(); p.days[0].entries[0].localTime = '08:00';
    const normalized = normalizePlan(p);
    expect(normalized.days[0].entries.map(e => e.sequence)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(p.days[0].entries[0].sequence).toBe(6);
    expect(planSchema.parse(plan(0)).days[0].entries).toEqual([]);
  });
  it('rejects duplicate entries and sequence, mismatched days and bad dates/times', () => {
    const p = plan(); p.days[0].entries[1].id = 'entry-0';
    expect(planSchema.safeParse(p).success).toBe(false);
    p.days[0].entries[1].id = 'entry-1'; p.days[0].entries[1].sequence = 0;
    expect(planSchema.safeParse(p).success).toBe(false);
    p.days[0].entries[1].sequence = 1; p.days[0].entries[1].dayId = 'wrong';
    expect(planSchema.safeParse(p).success).toBe(false);
    const bad = plan(); bad.days[0].date = '2026-02-30';
    expect(planSchema.safeParse(bad).success).toBe(false);
    bad.days[0].date = '2026-12-14'; bad.days[0].entries[0].localTime = '24:00';
    expect(planSchema.safeParse(bad).success).toBe(false);
  });
  it('validates versioned daily targets independently of meal count', () => {
    const t = { id: 'synthetic-targets', version: '1', startDate: '2026-12-14', endDate: '2026-12-20', targets: [{ metric: 'energyKcal', unit: 'kcal', lower: null, upper: 1700, provenance: source }] };
    expect(dailyTargetsSchema.safeParse(t).success).toBe(true);
    expect(dailyTargetsSchema.safeParse({ ...t, targets: [{ ...t.targets[0], lower: 1800 }] }).success).toBe(false);
  });
  it('does not accept a historical archive as a current assessment', () => {
    expect(assessmentSchema.safeParse({ status: 'historical-provisional', historicalScore: 97, score: null }).success).toBe(false);
  });
  it('resolves versioned class parameters and preserves explicit overrides', () => {
    expect(resolveScoringContext('post-workout', null, 'beach-abs', '1.1', [parameters]).parameters).toEqual(parameters);
    expect(resolveScoringContext('post-workout', 'lunch', 'beach-abs', '1.1', [parameters]).status).toBe('INVALID_INPUT');
    expect(resolveScoringContext('custom', null, 'beach-abs', '1.1', [parameters]).status).toBe('INCOMPLETE');
  });
  it('requires reassessment after portion or class changes (CL-11 contract)', () => {
    const c = { ...catalog(), parameters: [parameters], assessments: [assessment] };
    c.plans[0].days[0].entries[0].assessmentId = assessment.id;
    expect(validateCatalog(c).errors).toEqual([]);
    c.plans[0].days[0].entries[0].servingMultiplier = 2;
    expect(validateCatalog(c).errors.join()).toContain('reassessment');
    c.plans[0].days[0].entries[0].servingMultiplier = 1;
    c.plans[0].days[0].entries[0].scoringClassId = 'lunch';
    expect(validateCatalog(c).errors.join()).toContain('reassessment');
    expect(assessment.scoringClassId).toBe('snack');
  });
  it('preserves incomplete score intervals without certifying the lower bound', () => {
    const a = structuredClone(assessment);
    a.criteria[6] = { ...a.criteria[6], factor: null, points: null, deduction: null };
    a.score = null; a.interval = [95, 100]; a.status = 'INCOMPLETE';
    expect(assessmentSchema.parse(a).score).toBeNull();
    expect(assessmentSchema.safeParse({ ...a, score: 95 }).success).toBe(false);
    expect(assessmentSchema.safeParse({ ...a, interval: [100, 100] }).success).toBe(false);
    expect(assessmentSchema.safeParse({ ...assessment, profileVersion: 'wrong' }).success).toBe(false);
  });
  it('permits appended revisions but rejects mutations or deletion of old revisions', () => {
    const next = structuredClone(recipe);
    next.revisions.push({ ...structuredClone(recipe.revisions[0]), id: 'r2', parentRevisionId: 'r1' });
    expect(() => assertImmutableRevisions([recipe], [next])).not.toThrow();
    next.revisions[0].servings = 2;
    expect(() => assertImmutableRevisions([recipe], [next])).toThrow('Immutable revision');
    expect(() => assertImmutableRevisions([recipe], [])).toThrow('Immutable revision');
  });
});

describe('compatible units', () => {
  const q = (amount: number, unit: string) => ({ amount, unit, edibleGrams: null, status: 'estimated' });
  it('combines metric mass without mixing mass and volume', () => {
    expect(combineQuantities([q(1, 'kg'), q(40, 'g')])).toMatchObject({ amount: 1040, unit: 'g' });
    expect(combineQuantities([q(1, 'cup'), q(40, 'g')]).status).toBe('INCOMPATIBLE_UNITS');
    expect(combineQuantities([q(1, 'ml'), q(40, 'g')]).status).toBe('INCOMPATIBLE_UNITS');
    expect(combineQuantities([{ ...q(1, 'g'), amount: null }]).amount).toBeNull();
  });
  it('requires documented food-specific household conversion', () => {
    expect(resolveEdibleGrams(q(1, 'cup'), ingredient).grams).toBeNull();
    expect(resolveEdibleGrams(q(1, 'cup'), { ...ingredient, conversions: [{ unit: 'cup', edibleGramsPerUnit: 40, source }] })).toMatchObject({ grams: 40, status: 'estimated', source });
  });
});

it('preserves real bootstrap revisions and provisional archive separately from readiness', () => {
  const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
  const r = read('data/recipes/breakfast/mixed-berry-fig-greek-yogurt-bowl.json');
  const archive = read('data/assessments/mixed-berry-fig-greek-yogurt-bowl-legacy.json');
  const report = validateCatalog({ ...catalog(), recipes: [r], historicalArchives: [archive], ingredients: [], plans: [], classifications: defaultClassifications });
  expect(report.errors).toEqual([]); expect(report.readiness.length).toBeGreaterThan(0);
  expect(report.catalog.recipes[0].revisions.map(v => v.id)).toEqual(['r1', 'r2']);
  expect(report.catalog.historicalArchives[0].assessments.map(a => [a.historicalScore, a.score])).toEqual([[89, null], [97, null]]);
  archive.assessments[0].revisionId = 'missing';
  expect(validateCatalog({ ...report.catalog, historicalArchives: [archive] }).errors.join()).toContain('Dangling historical revision');
});
