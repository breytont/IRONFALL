# IRONFALL — current handoff

**Last updated:** 2026-12-02  
**Playable build:** v0.11.0 WEAPON MOUNTS  
**Latest gameplay change:** [5ed8a36](https://github.com/breytont/IRONFALL/commit/5ed8a368637a2b9e66c33c82cd2ea4c36ff58335)  
**Repository:** [breytont/IRONFALL](https://github.com/breytont/IRONFALL) | [Play](https://breytont.github.io/IRONFALL/)

Read [AGENTS.md](../AGENTS.md), [ART_GUIDE.md](ART_GUIDE.md), [GDD.md](GDD.md) and [TDD.md](TDD.md) before making changes. This file is a working checkpoint, not a design specification.

## Last owner feedback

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
| Weapon mounts, projectile alignment, firing arcs | Implemented in v0.11.0; first-pass tuning pending |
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

## Resume here: combat playtest and balance

1. Ask for or collect feedback on v0.11.0 in actual play, especially retreating while firing, quick turns, close-range combat, auto aim with one/two/three guns, and Android performance.
2. Tune the initial ±75° arm arcs and 240°/s torso rate only if playtesting supports it. Check for point-blank shots passing a target or nearby cover at the barrel, and aim/visual synchronization under movement and recoil.
3. Review wave pacing, enemy mix, difficulty curves, weapon and chassis progression, shop value and research economy. Use small testable changes; preserve approved player art, provisionally accepted enemy art and performance presets.
4. Later visual polish and source art archiving remain separate tasks. Do not restart enemy sprite production by default.

## Deferred work / known limitations

- First-pass firing arcs and torso speed are provisional. Check close-range muzzle/cover interactions, rapid target switching and actual mobile frame time before treating the system as final.
- More mobile profiling: measure frame time during dense waves on actual Android. Enemy movement collision loops still use broadphase rejection rather than full dynamic partitioning; further optimization is possible if needed. Do not remove gameplay-relevant wreckage to improve FPS.
- Single-file HTML has layered historical function overrides and embedded art. Future code organization can be improved, but avoid a disruptive rewrite during art production.
- GitHub Pages publication is not guaranteed merely by a merge. Owner confirmed improved gameplay, but no automated device benchmark was performed.
- No canonical original high-resolution asset archive for all artwork has been verified. The live game's embedded sprites are the durable implementation reference.

## Handoff discipline

At the end of each meaningful task, replace the current status and next step here, record approved vs provisional decisions, link the new PR or commit, and disclose any missing tests/assets. The next chat should use this file rather than starting over.
