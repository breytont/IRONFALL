# IRONFALL — current handoff

**Last updated:** 2026-12-02  
**Playable build:** v0.11.2 ESCALATION  
**Latest gameplay change:** [7485e5a](https://github.com/breytont/IRONFALL/commit/7485e5afbef754f6dfebb527e27c0c44d015ddbf)
**Repository:** [breytont/IRONFALL](https://github.com/breytont/IRONFALL) | [Play](https://breytont.github.io/IRONFALL/)

Read [AGENTS.md](../AGENTS.md), [ART_GUIDE.md](ART_GUIDE.md), [GDD.md](GDD.md) and [TDD.md](TDD.md) before making changes. This file is a working checkpoint, not a design specification.

## Last owner feedback

- v0.11.1: owner played Bastion and found late waves too easy, bosses boring when alone, airstrikes too rare. Enjoys infantry movement and requested distinctive vehicle/mech behaviors, randomized mech dashes, stronger enemy tiers, more radio operators/aircraft. Asked how to unlock Kodiak and Longbow: Technology research, 8 cores each. Preserve accepted player aiming.

- Owner loves the v0.11.0 aiming and independent torso rotation; current balance feels good. Preserve both rather than tuning them speculatively. Requested larger enemy groupings, including infantry concentrations, tank/infantry groups, and APC convoys with VTOL escort.

- All five player chassis are visually approved. Bastion was the last approved player mech, completed in v0.10.6.
- v0.10.7 was requested because combat and intermittent general slowdown occurred on Android. The owner reports the new build feels quite a bit better.
- The owner wants to return to art after creating persistent project documentation to prevent drift between chats.
- Standard enemy mech Review 02 received provisional acceptance: "That's fine for now." Integrate that accepted appearance without treating it as final polished art. Siege Colossus Review 01 was also provisionally accepted ("Yeah that's fine for now, I guess"). Neither enemy artwork is considered final polish.

## Current status

| Area | Status |
| --- | --- |
| Core gameplay, campaign, shop, meta research, destruction | Implemented; tuning ongoing |
| Wraith, Vanguard, Longbow, Kodiak, Bastion artwork | Approved and integrated |
| Weapons and basic battlefield/enemy sprites | Implemented; refinement remains possible |
| Standard enemy mech | Review 02 provisionally accepted and integrated in v0.10.8; refinements deferred |
| New hostile torso concept | 80-pixel runtime copy integrated; original high-resolution PNG not archived |
| Siege Colossus boss | Review 01 provisionally accepted and integrated in v0.10.9; refinements deferred |
| Asset Lab | Seven chassis; separate leg/torso/aim controls, slot count, arc and muzzle overlays |
| v0.10.7 mobile optimization | Merged via [PR #10](https://github.com/breytont/IRONFALL/pull/10); user reports improvement |
| Weapon mounts, projectile alignment, firing arcs | Implemented in v0.11.0; owner likes current aiming and torso behavior |
| Combined-arms formations | Implemented in v0.11.1; boss escorts added in v0.11.2 |
| Enemy escalation and behavior | Implemented in v0.11.2; provisional tuning, owner playtest pending |
| Final balance/presentation | Later work |

## Latest enemy art checkpoint

- Rejected generated legs repeatedly showed upright/oblique perspective, not the overhead footprint. Do not reuse them or generate composite sheets to solve this.
- Review 02 uses the original hostile torso (trimmed/rotated +X, 80-pixel runtime copy), exact Longbow leg silhouettes horizontally reversed and recolored to dark charcoal/muted red (gray multiplier 0.43), and an existing autocannon beneath the torso. Owner accepted it provisionally.
- v0.10.8 shares the hostile renderer between combat and Asset Lab. Leg color conversion is performed once at load, preserving alpha; old components remain as fallback if decoding fails. No player asset, combat stat, spawn, projectile origin or collision radius was intentionally changed.
- [Inspect enemy mech](https://breytont.github.io/IRONFALL/?inspect=hostile&v=0.10.8). The old review route redirects to this inspection.
- Since v0.11.0 the enemy mech's projectile origins use its actual visual mount and muzzle transform.
- Original high-resolution torso PNG is still not archived. Do not claim it is saved; embedded runtime copy is durable.

## Siege Colossus art checkpoint

- Review 01 provisionally accepted and integrated in v0.10.9. Original generated heavier torso runtime copy, horizontally reversed and darkened Bastion leg silhouettes, two existing heavy weapons mounted below torso. Shared combat and Asset Lab renderer; scale 1.85 and collision radius 47 unchanged.
- [Inspect the boss](https://breytont.github.io/IRONFALL/?inspect=boss&v=0.10.9). The old preview route redirects here. Original high-resolution torso PNG not archived. Both enemy mechs may be refined later; do not redo them without owner direction.
- Both scripts compile; targeted comparison confirmed nine combat/performance source sections unchanged and all unrelated embedded art bytes unchanged. Actual browser appearance, mobile performance and deployment not independently verified.
- Since v0.11.0 the three-projectile boss attack alternates the extra round between its two visible guns. Both muzzle anchors are represented in Asset Lab.

## Weapon mounts and firing arcs checkpoint

- Owner authorized proceeding with weapon mounting and arc work. Initial tuning chosen by implementer, not individually approved: both arm guns ±75° relative to torso (150° total), third/top mount 360°, player torso turns independently of legs at up to 240°/s.
- Auto aim turns the torso toward the nearest visible eligible-range hostile; arms choose the nearest in-arc target, or hold fire until one is available. The top mount may fire behind the torso. Manual aim turns the torso toward the cursor and holds arm fire outside the arc. Existing dash/abilities, movement, weapon capacities, damage/rate values and enemy counts retained.
- Shared mountPose, playerMountAt, enemyMechMounts, weaponSpriteLength and muzzlePoint helpers couple visual mounting and projectile/beam/flash origins. Leg heading stays movement-relative; torso/mounts rotate independently. Enemy mechs' torso follows existing aim; their shots originate at their guns with existing volley size and cadence.
- [Inspect weapon mounts and arcs](https://breytont.github.io/IRONFALL/?inspect=mounts&v=0.11.0). Asset Lab supports one/two/three player mounts, independent leg/torso/aim headings, firing modes and real mount/muzzle/arc overlays. Enemy mount count is fixed by chassis.
- Both scripts compile; 18,841 pure assertions passed (wraparound, angle limits, mount transforms, muzzle geometry, target eligibility, torso rate and rear-target behavior). Mock DOM/Canvas combat at 30/15/60 FPS passed, with 9 s simulation over 9 s elapsed at combined 30/15 FPS, successful shots and pause. Real browser graphics, mobile frame rate and Pages publication not independently verified. No embedded sprite changes.

## Combined-arms encounter checkpoint

- v0.11.1 groups the existing wave roster into randomized arrival packets: infantry concentrations (two or three original squads), light vehicle patrols, tank/infantry formations, APC/VTOL escorts, mech/infantry assaults, mortar support and VTOL attack wings. Each packet's detachments share an entry direction with staggered arrivals and lateral spacing.
- No deliberate changes to roster budgets, APC payloads, weapon/aim mechanics, HP, damage, rewards or individual enemy behavior. Keep the original special-wave identities, opening radio contact where present, and separate closing boss arrivals. Ordinary waves with both APCs and VTOLs include an escorted convoy; dedicated mechanized waves remain APC-focused. The initial wave roster is still generated by the earlier wavePlan overrides.
- Original scheduled delay budget is preserved and redistributed into short intra-packet gaps and longer intervals between packets. This deliberately changes pressure peaks, so actual difficulty may change even with identical counts. Spawn locations may fall back to normal random placement if cover or the player blocks the formation entry.
- Diagnostics shows the latest formation label. This is coordinated arrival, not a new persistent escort or vehicle formation AI; infantry and vehicles retain their existing behavior after spawning.
- Validation: both scripts compile; 6,480 randomized legacy-vs-grouped plans across 12 waves, three route settings and 180 seeds preserved every original descriptor and summed delay budget. Actual spawn functions in mock runtime produced 1,177 units across a 12-wave sample, with 259 grouped detachment placements (mean 96.5, max 213 world units from packet anchor on empty terrain). Mock combat at 30/15 FPS preserved 30 seconds of simulation, fired weapons and paused. Actual Android rendering, difficulty, and Pages publication not independently verified.

## Escalation checkpoint (v0.11.2)

- Enemy tier profiles: regular T1 unchanged; veteran T2 +25% HP, +8 armor, +5% damage, cooldown ×0.96; elite T3 +55% HP, +16 armor, +12% damage, cooldown ×0.90. Infantry receive 55% of added armor. Existing wave scaling remains. Tiers start on wave 4; veteran probability rises from 12% to 32%, elite from wave 8 up to 20%. Bosses have separate HP and damage/cooldown multipliers: wave 8 veteran ×1.30 HP; wave 12 elite ×1.60 HP. Rank pips and boss HP bar are runtime overlays, no sprite replacement. Salvage value per enemy unchanged.
- Ground units switch timed maneuver states instead of changing direction every frame. Light vehicles withdraw/flank/push, tanks and bosses hold/flank/push, unloaded APCs maneuver, VTOLs sometimes switch orbit direction. Enemy mechs get telegraphed lateral/rear dashes (0.24 s tell, 0.36 s dash, speed ×2.6) without invulnerability. Infantry behavior retained.
- Radio operators: extra veteran on ordinary waves 5–7, elite from wave 8, plus another veteran from wave 9. Dedicated mechanized/air-superiority waves keep their role. Tier 1/2/3 operators request up to 1/2/3 aircraft, with staggered impacts and a global cap of four queued strikes. Radio cooldown ×0.85 plus tier modifier. Warnings retain at least 3.6 s; airstrike friendly damage factor reduced from 0.65 to 0.25. Radar/jammer still interrupt requests.
- Bosses now enter within the wave instead of at the end: wave 8 approximately 48% through packet order; wave 12 roughly 45% and 75%, distinct packets. Each boss packet reserves an infantry squad and tank from the original roster. Conditional additional reserve escorts after the queue empties are finite (two on wave 8, three on wave 12) and only deploy while a boss is alive and support is low.
- Player stats, upgrade prices, aim/torso, art and graphics presets unchanged. Escalation is a provisional balance pass, not validated difficulty for all builds.
- Validation: two scripts compile; 24,574 assertions and 1,200 plan tests on the final tier tuning before dedicated escort grouping, then 3,600 final roster/plan comparisons including 900 escorted boss packets. Scripted empty-terrain combat across all five chassis showed mixed late-wave outcomes: Bastion cleared wave 8 with 87% HP; one wave 12 attempt lost, another cleared with 37% HP. Other chassis had mixed results. Initial overtuned values were rejected after stress testing. Final escort grouping received planner tests, not an additional full combat simulation. Mock DOM/Canvas is not a human playtest or device benchmark. Actual publication unverified.

## Resume here: escalation playtest

1. Play actual waves 8–12 with Bastion and another chassis. Evaluate boss/escort overlap, dash readability, airstrike frequency and whether high-tier enemies remain rewarding rather than oppressive.
2. Tune tier probabilities, reinforcement timing or airstrike cap first if needed; avoid increasing player nerfs or making bosses repetitive damage sponges. Preserve accepted aiming. Test late-game build differences and actual mobile frame time.
3. Continue gameplay refinement and visual polish as requested.

## Deferred work / known limitations

- Owner likes current firing arcs and torso speed; do not change without evidence or request. Check close-range muzzle/cover interactions and actual mobile frame time. Formation difficulty and cohesion still require actual playtesting.
- More mobile profiling: measure frame time during dense waves on actual Android. Enemy movement collision loops still use broadphase rejection rather than full dynamic partitioning; further optimization is possible if needed. Do not remove gameplay-relevant wreckage to improve FPS.
- Single-file HTML has layered historical function overrides and embedded art. Future code organization can be improved, but avoid a disruptive rewrite during art production.
- GitHub Pages publication is not guaranteed merely by a merge. Owner confirmed improved gameplay, but no automated device benchmark was performed.
- No canonical original high-resolution asset archive for all artwork has been verified. The live game's embedded sprites are the durable implementation reference.

## Handoff discipline

At the end of each meaningful task, replace the current status and next step here, record approved vs provisional decisions, link the new PR or commit, and disclose any missing tests/assets. The next chat should use this file rather than starting over.
