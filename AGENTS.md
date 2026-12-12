# Agent instructions

Read docs/project-context.md, docs/architecture.md, docs/requirements.md, docs/roadmap.md, docs/design-system.md, docs/meal-inventory.md and docs/standards/mnp-v1.0.md before implementation.

- Preserve React, TypeScript and Vite unless an architectural change is documented.
- Keep domain logic independent of UI. Validate data and test calculations.
- Never invent historical recipes, nutrient values, scores or source citations. Mark missing values explicitly.
- Treat scores as qualitative until a documented rubric is approved.
- Keep personal health data, credentials and private plans out of this public repository.
- Use accessible, responsive UI and stable meal IDs. Store private planning state locally.
- Run build and relevant tests before reporting completion. Report failures and untested behavior.
- Update README and relevant documentation with each substantive change.
- Work on a feature branch; review diffs before merging. Do not deploy or change repository settings without approval.
- Use concise documentation, active voice and no em dashes.

- Follow the approved MNP Design Standard v1.0 in docs/design-system.md for all visual implementation. Do not substitute layouts or palettes without explicit approval.

## Session routine

### Begin
- Check `git status --short --branch` and `git branch -vv` to identify the current branch, uncommitted work and upstream.
- Fetch from the remote when network access is available, then check whether the intended branch is behind or has diverged. Report network failures.
- Preserve existing work. Do not switch branches or pull over uncommitted changes without checking their impact. Update the intended branch with a fast-forward pull when appropriate; do not merge or rebase automatically to resolve divergence.
- Start new implementation work on a feature branch based on up-to-date `main`, unless the user directs otherwise.

### End
- Review `git status` and summarize changes, verification results, outstanding work and the current branch.
- Explain whether changes are committed and pushed so another workstation can access them. Commit or push only when authorized by the user.
- Do not assume browser-local plans transfer between workstations. They remain on the originating browser until a transfer or sync feature is implemented.
