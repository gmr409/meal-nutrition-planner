# Meal Nutrition Planner

A nutrition analysis, meal planning and grocery management application featuring standardized Meal Nutrition Profiles (MNP).

## Status
Version 0.1.0: initial scaffold. The application shell is implemented; a provisional recipe storage bootstrap is present; verified meal records, MNP assets, planning and grocery workflows are pending. Build and browser tests have not yet been run.

## Development
Install a supported Node.js release (Node 22 recommended), then run:

```sh
npm install
npm run dev
```

Create a production build with `npm run build` and preview with `npm run preview`.

## Architecture
React, TypeScript and Vite. The initial scaffold uses plain CSS; Tailwind, charts, schema validation and automated tests are planned. The MVP will bundle meal data with the site and store personal planning state in browser-local storage. GitHub Pages deployment is planned, not configured. A backend persistence strategy remains undecided.

## Documentation
- [Architecture and n-tier logical diagram](docs/architecture.md#logical-architecture)
- [Requirements](docs/requirements.md)
- [Recipe storage and migration status](docs/recipe-storage.md)
- [MNP v2.1 standard](docs/standards/mnp-v2.1.md)
- [Approved MNP v2.1 classification and flexible planning extension](docs/standards/meal-classification-and-planning.md)

## Roadmap
1. Recover historical recipes, five-day plan and grocery standard v3.0.
2. Define ingredient and meal schemas, nutrient provenance and scoring rules.
3. Optimize meals and publish individual profiles with MNP visuals.
4. Implement weekly meal planning and serving adjustment.
5. Implement grocery aggregation and shopping checklists.
6. Add tests, CI and GitHub Pages deployment.
7. Add local plan export and import, then evaluate backend persistence for sync, accounts, meal editing, sharing and food data management.

See the [development roadmap](docs/roadmap.md) for scope and dependencies.

## Privacy and nutrition
This repository is public. Do not commit personal health data, private plans or credentials. Nutritional values are estimates unless verified; MNP scores are not validated clinical measures. Historical scores remain provisional until recalculated under the approved rubric. No license has been selected yet.

## Approved visual design

The authoritative [MNP Design Standard v1.0](docs/design-system.md) specifies the editorial desktop layout, mobile-first meal card, split-panel infographic, Botanical light theme and Graphite dark theme. Implementation and accessibility testing remain pending.
