# IRONFALL — current handoff

**Last updated:** 2026-12-02  
**Playable build:** v0.10.8 ENEMY MECH  
**Latest gameplay change:** [4911bf5](https://github.com/breytont/IRONFALL/commit/4911bf5639bb9a3ef8621cb448d3e9db76cd6934)  
**Repository:** [breytont/IRONFALL](https://github.com/breytont/IRONFALL) | [Play](https://breytont.github.io/IRONFALL/)

Read [AGENTS.md](../AGENTS.md), [ART_GUIDE.md](ART_GUIDE.md), [GDD.md](GDD.md) and [TDD.md](TDD.md) before making changes. This file is a working checkpoint, not a design specification.

## Last owner feedback

- All five player chassis are visually approved. Bastion was the last approved player mech, completed in v0.10.6.
- v0.10.7 was requested because combat and intermittent general slowdown occurred on Android. The owner reports the new build feels quite a bit better.
- The owner wants to return to art after creating persistent project documentation to prevent drift between chats.
- Standard enemy mech Review 02 received provisional acceptance: "That's fine for now." Integrate that accepted appearance without treating it as final polished art. Next: Siege Colossus boss artwork.

## Current status

| Area | Status |
| --- | --- |
| Core gameplay, campaign, shop, meta research, destruction | Implemented; tuning ongoing |
| Wraith, Vanguard, Longbow, Kodiak, Bastion artwork | Approved and integrated |
| Weapons and basic battlefield/enemy sprites | Implemented; refinement remains possible |
| Standard enemy mech | Review 02 provisionally accepted and integrated in v0.10.8; refinements deferred |
| New hostile torso concept | 80-pixel runtime copy integrated; original high-resolution PNG not archived |
| Siege Colossus boss | Existing placeholder components; final dedicated art not approved |
| Asset Lab | Five player chassis plus standard enemy; boss inspection next |
| v0.10.7 mobile optimization | Merged via [PR #10](https://github.com/breytont/IRONFALL/pull/10); user reports improvement |
| True weapon firing arc restrictions | Agreed direction; deferred, not implemented |
| Final balance/presentation | Later work |

## Latest enemy art checkpoint

- Rejected generated legs repeatedly showed upright/oblique perspective, not the overhead footprint. Do not reuse them or generate composite sheets to solve this.
- Review 02 uses the original hostile torso (trimmed/rotated +X, 80-pixel runtime copy), exact Longbow leg silhouettes horizontally reversed and recolored to dark charcoal/muted red (gray multiplier 0.43), and an existing autocannon beneath the torso. Owner accepted it provisionally.
- v0.10.8 shares the hostile renderer between combat and Asset Lab. Leg color conversion is performed once at load, preserving alpha; old components remain as fallback if decoding fails. No player asset, combat stat, spawn, projectile origin or collision radius was intentionally changed.
- [Inspect enemy mech](https://breytont.github.io/IRONFALL/?inspect=hostile&v=0.10.8). The old review route redirects to this inspection.
- Enemy projectile origins are still the legacy combat origin, not the side-mounted gun's visual muzzle. Aligning them could change hit geometry and is deferred to weapon-mount/arc work.
- Original high-resolution torso PNG is still not archived. Do not claim it is saved; embedded runtime copy is durable.

## Resume here: Siege Colossus boss artwork

**Review 01 available:** [Assembled Siege Colossus preview](https://breytont.github.io/IRONFALL/preview/colossus.html). Generated isolated heavier torso, trimmed/rotated into +X runtime copy (94 × 96 WebP); reused approved Bastion left/right overhead leg geometry, with the same horizontal reversal and dark charcoal/red palette conversion as accepted hostile Review 02. Two heavy weapons mounted under the torso. Preview uses current Asset Lab renderer, boss scale 1.85, gameplay radius 47 unchanged. Preview commit a923a4a; production index.html untouched. Syntax validation passed for preview and patched game scripts. Actual browser appearance and Pages publication not independently verified. Owner visual review pending. The next step is review of the **assembled** mech, not generation of additional isolated components. Original high-resolution torso is not archived in GitHub.

1. Inspect approved player and provisionally accepted hostile components in the current game. Retrieve actual existing overhead geometry before producing new art.
2. Develop a distinct heavier boss silhouette, with a charcoal/red faction palette and substantial armor. Preserve the existing boss radius and mechanics.
3. Generate an isolated overhead torso and independent overhead leg components, or adapt verified overhead geometry if generation fails. Do not create upright legs or composite sheets. Follow ART_GUIDE and stop repeating failed methods.
4. Reuse compatible weapon sprites where appropriate; assemble using the shared live renderer and extend Asset Lab for boss inspection.
5. Obtain owner approval on the assembled preview before integrating into the playable game. Verify actual combat scale, gait, mounting and performance. Update handoff and changelog.

Do not combine this work with weapon arc restrictions or balance changes. Standard enemy artwork can be revisited later if requested.

## Deferred work / known limitations

- Weapon firing arcs: constrain side mounts relative to torso/upper-body rotation, with a third weapon above; coordinate design and combat implications separately. Current game still permits free weapon rotation.
- More mobile profiling: measure frame time during dense waves on actual Android. Enemy movement collision loops still use broadphase rejection rather than full dynamic partitioning; further optimization is possible if needed. Do not remove gameplay-relevant wreckage to improve FPS.
- Single-file HTML has layered historical function overrides and embedded art. Future code organization can be improved, but avoid a disruptive rewrite during art production.
- GitHub Pages publication is not guaranteed merely by a merge. Owner confirmed improved gameplay, but no automated device benchmark was performed.
- No canonical original high-resolution asset archive for all artwork has been verified. The live game's embedded sprites are the durable implementation reference.

## Handoff discipline

At the end of each meaningful task, replace the current status and next step here, record approved vs provisional decisions, link the new PR or commit, and disclose any missing tests/assets. The next chat should use this file rather than starting over.
