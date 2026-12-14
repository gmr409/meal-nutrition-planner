# Project context

## Purpose
Meal Nutrition Planner is a single-user web application for nutritional analysis, meal planning and grocery list building. MNP also denotes Meal Nutrition Profile, the standardized meal documentation format.

## Decisions
- Public repository: gmr409/meal-nutrition-planner.
- Static-first React, TypeScript and Vite; GitHub Pages intended.
- Structured meal and ingredient data, local browser planning state.
- [MNP v2.1](standards/mnp-v2.1.md) is approved as of December 13, 2026. The visual design standard remains v1.0, with desktop and mobile references linked in design-system.md.
- Master Nutritional Grocery List v3.0 is the intended ingredient standard. Its full source is not yet recovered.
- Target meal score is 95/100. Historical scores remain provisional until recalculated under the approved rubric. Scores are not validated clinical measures.
- Support variety, fat loss, muscle development, recovery and adherence without publishing personal health information.

## Current baseline
Version 0.1.0 contains a placeholder application shell, validated domain contracts and foundational documentation. Build, lint, unit tests and curated-data validation are verified; browser behavior and deployment remain unverified. No license selected. Plain CSS, Zod, Ajv, ESLint and Vitest are implemented. Tailwind, Recharts and Playwright remain proposals. See [domain contracts](domain-contracts.md) for verification and remaining scope.

## Scope
Recover every previously discussed meal, including the original five-day plan, optimize recipes, produce MNPs and individual pages, and support weekly planning and grocery aggregation. Do not claim migration completeness until source records are reconciled.
