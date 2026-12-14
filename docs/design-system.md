# Design system

## MNP Design Standard v1.0

Status: Approved. This is the authoritative visual design baseline and supersedes earlier proposed palettes and meal layouts.

## Responsive layouts

- Desktop: Option B, Editorial Nutrition Profile. Hero section with meal title, identity, score and food photograph; nutrient summary strip immediately below; ingredients and portions alongside the eight-criterion weighted assessment; preparation and additional nutritional details below.
- Mobile: Option D, Mobile-first Meal Card. Photograph first, then meal identity and score, compact calorie/protein/fiber summary, and expandable full nutrition, ingredients, preparation and assessment sections.
- Shareable infographic: Option A, landscape split panel with details on the left and meal photography on the right.

## Approved themes

| Semantic token | Botanical (light) | Graphite (dark) |
|---|---|---|
| Background | #F3F5EF | #151719 |
| Surface | #FFFFFF | #222629 |
| Primary text | #233B30 | #F4F5F5 |
| Secondary text | #617366 | #A9B3B7 |
| Primary accent | #37684C | #8BC8AA |
| Secondary accent | #E0EBDD | #303E38 |
| Border | #D8E1D6 | #3D4548 |

Centralize these values in CSS semantic tokens. Follow the operating system theme by default and provide a manual override. Use the same food photography in both themes. Inter is the proposed primary typeface, with system sans-serif fallbacks. Typography selection and WCAG 2.2 AA contrast and accessibility testing remain pending.

## Navigation

Overview, Meal library, Weekly planner, Grocery list, Ingredient library, Nutrition standards and Settings. Use responsive navigation and stable hash routes for static hosting.

## Components

Meal cards, search/filter controls, nutrition tables, macro bars, weekly calendar, serving controls, grocery checklist and empty/error states. Support keyboard navigation, visible focus, accessible names and text alternatives. Never rely on color alone.

## Meal profiles

Display meal name, stable ID, category, serving size, photograph, score out of 100, recipe revision and nutritional verification status. Show calories, protein, carbohydrates, total fat, fiber, sodium, saturated fat and added sugar. Include exact ingredient quantities, preparation instructions and timing, eight weighted assessment criteria, relevant micronutrients and omega-3, allergens, dietary considerations and grocery integration. Preserve total sugar and macro distribution where available. Mark unavailable values explicitly.

Minimum acceptable meal score: 95/100. Apply the approved MNP v2.0 rubric. Historical scores remain provisional until recalculated. Use textual status labels alongside any score colors: 95–100 meets standard; 90–94 requires optimization; below 90 requires revision. Protein blue, carbohydrates green and fat gold remain semantic chart conventions, subject to contrast testing.

See [MNP v2.0 functional standard](standards/mnp-v2.0.md).

## Images

Use realistic food photography, natural lighting, neutral backgrounds, consistent plating and accurate ingredient representation. Use approved or properly licensed food assets. Generated images are illustrative, not proof of ingredients or quantities. Store assets by stable meal ID; record provenance and provide alt text. Keep nutritional data separate from photography and presentation.

## Implementation status

The layouts and Botanical/Graphite themes are approved. Application implementation, final typography, reference image asset integration and accessibility testing remain pending.

## Visual references

| Layout | Botanical | Graphite |
|---|---|---|
| Desktop | [Reference](design-references/desktop-botanical.svg) | [Reference](design-references/desktop-graphite.svg) |
| Mobile | [Reference](design-references/mobile-botanical.svg) | [Reference](design-references/mobile-graphite.svg) |

These SVGs specify visual hierarchy and exact semantic theme colors. The bowl illustration is a placeholder for approved food photography. Sample nutritional figures and overall score are provisional; per-criterion scores remain unavailable. Do not use the figures as validated recipe data. The written standard controls any conflict. Mobile expandable sections are depicted in their collapsed state. SVG files are static, not an implementation or accessibility test.
