# Architecture

Static-first React and TypeScript application built with Vite. Feature modules separate meal profiles, planning and groceries. JSON records are validated at build time. Personal plans remain in local storage. GitHub Pages is the intended hosting target. Use hash routing for direct links on static hosting.

## Data boundaries
Ingredient records define canonical units and grocery categories. Meal records reference ingredients and serving quantities. Plans reference meal IDs and serving multipliers. Grocery aggregation sums compatible units only. Nutrient totals must preserve missing values rather than treating them as zero.
