# Meal Nutrition Planner

A nutrition analysis, meal planning and grocery management application featuring standardized Meal Nutrition Profiles (MNP).

## Status
The app supports MNP v2.1 assessments and bounded optimization, immutable recipe revisions, nutrition comparisons, weekly meal plans, and grocery checklists. It includes the provisional yogurt bowl and its original and proposed optimized revisions. Historical scores remain provisional.

## GitHub Pages
The Pages workflow runs tests and builds the static Vite bundle on main. Select **GitHub Actions** under **Settings → Pages → Build and deployment → Source** to activate publishing. The app uses relative assets and hash routes for the project URL.

Private plans and user-entered recipe data live in browser-local storage. Settings exports a JSON copy. Browser data is scoped to each hosting address.

## Development
Use Node 24.3.0 (`nvm use` reads `.nvmrc`) and npm 11.4.2, the verified environment. Node 22.13+, 24.x and 26+ satisfy tooling engine ranges; other versions have not been tested. Install from the lockfile:

```sh
npm ci
npm run dev
```

Create a production build with `npm run build` and preview with `npm run preview`.

Run `npm run check` for lint, unit tests, TypeScript, curated-data validation and production build. Individual commands are `npm run lint`, `npm test` and `npm run validate:data`. Invalid data or broken references fail the build. Provisional source gaps are reported separately and do not certify scoring readiness. See [domain contracts and verification](docs/domain-contracts.md).

## Architecture
React, TypeScript and Vite with plain CSS. Zod provides runtime validation and inferred types; Ajv checks bootstrap JSON Schema; ESLint and Vitest provide linting and unit tests. The app bundles curated recipes with the site and stores personal planning state in browser-local storage. A backend persistence strategy remains undecided.

## Documentation
- [Architecture and n-tier logical diagram](docs/architecture.md#logical-architecture)
- [Requirements](docs/requirements.md)
- [Domain contracts and verification](docs/domain-contracts.md)
- [Recipe storage and migration status](docs/recipe-storage.md)
- [MNP v2.1 standard](docs/standards/mnp-v2.1.md)
- [Approved MNP v2.1 classification and flexible planning extension](docs/standards/meal-classification-and-planning.md)

## Roadmap
1. Recover historical recipes, five-day plan and grocery standard v3.0.
2. Extend the validated domain contracts with sourced ingredients and executable versions of the approved scoring parameters.
3. Optimize meals and publish individual profiles with MNP visuals.
4. Implement weekly meal planning and serving adjustment.
5. Implement grocery aggregation and shopping checklists.
6. Add tests, CI and GitHub Pages deployment.
7. Add local plan export and import, then evaluate backend persistence for sync, accounts, meal editing, sharing and food data management.

See the [development roadmap](docs/roadmap.md) for scope and dependencies.

## Privacy and nutrition
This repository is public. Do not commit personal health data, private plans or credentials. Nutritional values are estimates unless verified; MNP scores are not validated clinical measures. Historical scores remain provisional until recalculated under the approved rubric. No license has been selected yet.

## Approved visual design

The authoritative [MNP Design Standard v1.0](docs/design-system.md) specifies the editorial desktop layout, mobile-first meal card, split-panel infographic, Botanical light theme and Graphite dark theme. The app uses the approved themes and responsive meal profile layouts.
