import { quantitySchema, type Ingredient } from './contracts';

// Caller must group one ingredient/preparation state before combining quantities.
// Only exact metric conversions are automatic. Household measures need food-specific evidence.
const metric = { g: ['mass', 1], kg: ['mass', 1000], mg: ['mass', 0.001], ml: ['volume', 1], l: ['volume', 1000] } as const;
export function combineQuantities(input: unknown[]) {
  const quantities = input.map(q => quantitySchema.parse(q));
  if (quantities.some(q => q.amount === null)) return { status: 'INCOMPLETE' as const, amount: null, unit: null };
  const first = quantities[0];
  if (!first) return { status: 'COMPLETE' as const, amount: 0, unit: null };
  const basis = first.unit in metric ? metric[first.unit as keyof typeof metric] : null;
  if (!basis) {
    if (quantities.some(q => q.unit !== first.unit)) return { status: 'INCOMPATIBLE_UNITS' as const, amount: null, unit: null };
    const amount = quantities.reduce((s, q) => s + q.amount!, 0);
    if (!Number.isFinite(amount)) throw new Error('Quantity overflow');
    return { status: 'COMPLETE' as const, amount, unit: first.unit };
  }
  let total = 0;
  for (const q of quantities) {
    const conversion = q.unit in metric ? metric[q.unit as keyof typeof metric] : null;
    if (!conversion || conversion[0] !== basis[0]) return { status: 'INCOMPATIBLE_UNITS' as const, amount: null, unit: null };
    total += q.amount! * conversion[1];
  }
  if (!Number.isFinite(total)) throw new Error('Quantity overflow');
  return { status: 'COMPLETE' as const, amount: total, unit: basis[0] === 'mass' ? 'g' : 'ml' };
}
export function resolveEdibleGrams(input: unknown, ingredient: Ingredient) {
  const q = quantitySchema.parse(input);
  if (q.edibleGrams !== null) return { grams: q.edibleGrams, status: q.status, source: null };
  if (q.amount === null) return { grams: null, status: 'unknown' as const, source: null };
  const conversion = ingredient.conversions.find(c => c.unit === q.unit);
  if (!conversion) return { grams: null, status: 'unknown' as const, source: null };
  const grams = q.amount * conversion.edibleGramsPerUnit;
  if (!Number.isFinite(grams)) throw new Error('Mass overflow');
  return { grams, status: 'estimated' as const, source: conversion.source };
}
