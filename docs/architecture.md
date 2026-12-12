# Architecture

The MVP is a static-first React and TypeScript application built with Vite. Feature modules separate meal profiles, planning and groceries. Meal and ingredient records are bundled with the site and validated at build time. Personal plans remain in browser local storage. GitHub Pages is the intended MVP hosting target. Use hash routing for direct links on static hosting.

## Logical architecture

```mermaid
flowchart TB
    user[User] -->|Uses| ui
    source[Curated meal and ingredient records] -->|Build-time validation| bundle[Static site bundle]
    host[Static hosting<br/>GitHub Pages intended] -->|Serves| bundle

    subgraph browser[Browser]
        bundle --> ui
        bundle --> data[Bundled meal and ingredient data]
        subgraph app[React application]
            ui[Accessible interface and hash routes]
            library[Meal library and profiles]
            planner[Weekly planner]
            grocery[Grocery checklist]
            domain[Domain logic<br/>nutrition and grocery calculations]
            ui --> library
            ui --> planner
            ui --> grocery
            library --> domain
            planner --> domain
            grocery --> domain
        end
        data --> domain
        planner <-->|Read and save plans| local[Browser local storage]
    end

    future[Future backend persistence<br/>strategy undecided]
    app -.->|Future integration| future
```

The diagram describes the intended logical design, not completed implementation. Plans reference stable meal IDs and serving multipliers. Nutrition calculations preserve unavailable values, and grocery aggregation combines only compatible units. The future backend represents an open decision, not a selected database or service.

## Future persistence
The backend persistence strategy is undecided. Future work should support cross-device plan sync and recovery, in-app meal editing with changes available across devices, accounts and multiple users, shared plans, and a larger or frequently updated food database. Evaluate storage, hosting, authentication, access controls, privacy, backup and migration before selecting a backend. Keep domain logic independent of storage so the MVP can evolve without rewriting nutrition or grocery calculations.

## Data boundaries
Ingredient records define canonical units and grocery categories. Meal records reference ingredients and serving quantities. Plans reference meal IDs and serving multipliers. Grocery aggregation sums compatible units only. Nutrient totals must preserve missing values rather than treating them as zero.
