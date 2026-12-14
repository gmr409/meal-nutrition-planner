# Architecture

The MVP is a static-first React and TypeScript application built with Vite. Feature modules separate meal profiles, planning and groceries. Meal and ingredient records are bundled with the site and validated at build time. Personal plans remain in browser local storage. GitHub Pages is the intended MVP hosting target. Use hash routing for direct links on static hosting.

## Logical architecture

```mermaid
flowchart TB
    user[User] --> presentation
    subgraph browser[Browser: MVP runtime]
        direction TB
        subgraph presentation[Presentation tier]
            ui[React interface and hash routes<br/>Meal library and profiles · Weekly planner · Grocery checklist]
        end
        subgraph application[Application and domain tier]
            logic[Planning and domain logic<br/>Nutrition calculations · Grocery aggregation]
        end
        subgraph data[Data tier]
            catalog[Bundled meal and ingredient records]
            local[Browser local storage<br/>Private plans]
        end
        ui --> logic
        logic --> catalog
        logic <-->|Read and save plans| local
    end
    source[Curated records] -->|Build-time validation| bundle[Static site bundle]
    host[Static hosting<br/>GitHub Pages intended] -->|Serves| bundle
    bundle --> browser
    logic -.->|Potential future integration| backend[Future backend persistence<br/>Strategy undecided]
```

These are logical tiers, not separate deployed servers. In the MVP, all three run in the browser and the site is served as static files. The diagram describes the intended design, not completed implementation. Plans reference stable meal IDs and serving multipliers. Nutrition calculations preserve unavailable values, and grocery aggregation combines only compatible units. The dashed future backend represents an open decision, not a selected database or service.

## Future persistence
The backend persistence strategy is undecided. Future work should support cross-device plan sync and recovery, in-app meal editing with changes available across devices, accounts and multiple users, shared plans, and a larger or frequently updated food database. Evaluate storage, hosting, authentication, access controls, privacy, backup and migration before selecting a backend. Keep domain logic independent of storage so the MVP can evolve without rewriting nutrition or grocery calculations.

## Data boundaries
Ingredient records define canonical units and grocery categories. Meal records reference ingredients and serving quantities. Plans reference meal IDs and serving multipliers. Grocery aggregation sums compatible units only. Nutrient totals must preserve missing values rather than treating them as zero.

## Flexible meal planning

Represent each plan day as an ordered collection of planned meal entries, each referencing a recipe revision, serving multiplier, occasion and scoring class. Timing is optional. Do not encode breakfast, lunch and dinner as fixed fields. See [classification and planning extension](standards/meal-classification-and-planning.md) for the approved versioned scoring context and daily aggregation contract.

## Curated recipe storage

The initial storage contract is documented in [recipe storage](recipe-storage.md). Curated JSON recipes and immutable revisions reside in data/recipes, historical assessment archives in data/assessments, and published meal assets in public/assets/meals. The ingredient and executable profile catalogs remain pending. This does not introduce backend persistence or change the static-first deployment model.

## Implemented domain boundary

`src/domain` provides storage-independent Zod contracts, reference and readiness validation, classification context resolution and compatible-unit helpers. `scripts/validate-data.ts` validates curated files before every production build, using the bootstrap JSON Schemas and runtime contracts. The application shell is not yet connected to this catalog. Nutrition calculation, daily aggregation, scoring, optimization and browser persistence remain future work. See [domain contracts](domain-contracts.md).
