# IRONFALL — contributor and AI instructions

This is the persistent onboarding file for human and AI contributors. Read it first on every new chat or coding session. Last reconciled: 2026-12-02, game v0.11.1.

## Start here

1. Read [HANDOFF](docs/HANDOFF.md) for the current checkpoint and exact next task, and [ROADMAP](docs/ROADMAP.md) for the owner-approved phase sequence, checklist and acceptance gates.
2. Read [GDD](docs/GDD.md) for creative intent, accepted mechanics and scope.
3. Read [TDD](docs/TDD.md) for the real implementation, invariants and validation.
4. Read [ART_GUIDE](docs/ART_GUIDE.md) before touching any art; its approved production process is mandatory.
5. Read [CHANGELOG](CHANGELOG.md), then inspect the current main branch and relevant source functions. Do not assume a chat summary reflects the latest committed build.

Repository: https://github.com/breytont/IRONFALL
Playable deployment: https://breytont.github.io/IRONFALL/

## Operating rules

- Treat the owner's latest explicit decisions as authoritative. The repository documents hold durable decisions; code is authoritative for what is actually implemented. If they conflict, identify the discrepancy instead of silently changing either.
- Distinguish implemented, tested, deployed, visually approved, proposed and deferred. Existing placeholder art is not automatically approved final art.
- Work autonomously on scoped tasks with minimal owner input. Ask only when a decision materially changes design, scope or an established approval gate. Do not repeatedly ask for information already in the repository.
- Preserve existing mechanics, approved artwork, research saves and mobile performance unless the owner authorizes changes. Avoid adding features simply because they sound appealing.
- Keep changes small and traceable. Use a feature branch, scoped commits and a pull request; review and test before merging. A merge is not proof that GitHub Pages published the build. Verify deployment when possible; otherwise disclose the limitation.
- Owner direction (2026-12-03): publish all in-scope gameplay and art updates to the normal public playable main/Pages build after relevant validation; the owner prefers to evaluate them there and request revisions afterward. Keep branch/PR review for traceability, but do not require a separate preview or owner approval before publishing an authorized change unless explicitly requested. For artwork, use independent Longbow-style components, inspect the assembled live renderer, and retain Asset Lab where useful. Do not redesign approved chassis or expand scope without authorization. Never equate a merge with verified Pages publication.
- For a code-only optimization or routine fix already authorized, proceed through validation and merge without requiring extra visual approval.
- No unbounded work loops. If a generation or integration attempt fails twice in materially the same way, diagnose the cause, change the method or present the blocker. Do not recycle a rejected asset indefinitely.
- Do not claim tests, live access, image storage or deployments that have not actually happened. A mock canvas test does not measure Android GPU performance.
- Preserve the public playable URL, avoid adding secrets/personal information to this public repo, and do not overwrite unrelated files.

## Definition of done

A feature is complete only when implementation, relevant validation, documentation and status are aligned. For art, add owner approval and live-renderer inspection. Before ending a substantial session or switching chats:

- Update docs/HANDOFF.md with the current version/commit, what changed, next atomic task, pending approvals and known blockers.
- Update the relevant GDD/TDD/art guide when a durable rule changes; do not turn the GDD into a daily diary.
- Append a brief CHANGELOG entry when the playable version changes. Documentation-only commits do not require a game version bump.
- Keep the README and links valid. Record any tests that were not run and any unresolved asset or deployment dependency.

A fresh session should be able to read these files and continue without recovering the entire previous conversation.
