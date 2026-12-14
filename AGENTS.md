# Agent instructions

Read docs/project-context.md, docs/architecture.md, docs/requirements.md, docs/roadmap.md, docs/design-system.md, docs/meal-inventory.md and docs/standards/mnp-v2.1.md before implementation.

- Preserve React, TypeScript and Vite unless an architectural change is documented.
- Keep domain logic independent of UI. Validate data and test calculations.
- Never invent historical recipes, nutrient values, scores or source citations. Mark missing values explicitly.
- Apply the approved MNP v2.1 rubric; preserve historical scores as provisional until recalculated.
- Keep personal health data, credentials and private plans out of this public repository.
- Use accessible, responsive UI and stable meal IDs. Store private planning state locally.
- Run build and relevant tests before reporting completion. Report failures and untested behavior.
- Update README and relevant documentation with each substantive change.
- Work on a feature branch; review diffs before merging. Do not deploy or change repository settings without approval.
- Use concise documentation, active voice and no em dashes.

- Follow the approved MNP Design Standard v1.0 in docs/design-system.md for all visual implementation. Do not substitute layouts or palettes without explicit approval.

## Session routine

### Begin
- When the user says "begin session", fetch the remote, switch to `main` and fast-forward pull from `origin/main`. Check for and preserve uncommitted work first. If switching or pulling is unsafe, or the branches have diverged, report the blocker without discarding changes.
- Check `git status --short --branch` and `git branch -vv` to identify the current branch, uncommitted work and upstream.
- Fetch from the remote when network access is available, then check whether the intended branch is behind or has diverged. Report network failures.
- Preserve existing work. Do not switch branches or pull over uncommitted changes without checking their impact. Update the intended branch with a fast-forward pull when appropriate; do not merge or rebase automatically to resolve divergence.
- Start new implementation work on a feature branch based on up-to-date `main`, unless the user directs otherwise.

### End
- When the user says "end session", this authorizes committing the session's work, reviewing the diff, merging the feature branch into `main`, and pushing `main` to the remote. Fetch first and preserve unrelated work. If conflicts or other blockers prevent a safe merge or push, report them rather than discarding changes.
- Review `git status` and summarize changes, verification results, outstanding work and the current branch.
- Explain whether changes are committed, merged and pushed so another workstation can access them. Outside the "end session" instruction, commit or push only when authorized by the user.
- Do not assume browser-local plans transfer between workstations. They remain on the originating browser until a transfer or sync feature is implemented.

## Nutrition engine governance

Read docs/standards/meal-evaluation-methodology.md, docs/standards/meal-optimization-methodology.md and docs/standards/nutrition-profiles/ before nutrition engine implementation. These numeric rules were approved on December 13, 2026. Implement the approved versions and execute their acceptance tests. Changes require explicit owner approval and a version increment. Use the selected profile version for both scoring and optimization. Preserve missing data, provenance, recipe revisions and unrounded score comparisons. Do not certify historical scores or claim clinical validation.

Apply the approved classification extension in docs/standards/meal-classification-and-planning.md. Preserve scoring class and parameter version, support variable daily meal counts, and run the CL acceptance scenarios.

## Recipe storage governance

Read docs/recipe-storage.md and data/recipes/README.md before migrating recipes. Preserve immutable revisions, separate historical provisional assessments from current MNP v2.1 scores, validate references and units, and do not publish third-party assets without appropriate permission.
