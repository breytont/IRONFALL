# IRONFALL — current handoff

**Last updated:** 2026-12-02  
**Playable build:** v0.10.9 SIEGE COLOSSUS  
**Latest gameplay change:** [cf737ba](https://github.com/breytont/IRONFALL/commit/cf737ba246cf823363d5f096923d931722ceccdc)  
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
| Asset Lab | Five player chassis, standard enemy and Siege Colossus |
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

## Siege Colossus art checkpoint

- Review 01 provisionally accepted and integrated in v0.10.9. Original generated heavier torso runtime copy, horizontally reversed and darkened Bastion leg silhouettes, two existing heavy weapons mounted below torso. Shared combat and Asset Lab renderer; scale 1.85 and collision radius 47 unchanged.
- [Inspect the boss](https://breytont.github.io/IRONFALL/?inspect=boss&v=0.10.9). The old preview route redirects here. Original high-resolution torso PNG not archived. Both enemy mechs may be refined later; do not redo them without owner direction.
- Both scripts compile; targeted comparison confirmed nine combat/performance source sections unchanged and all unrelated embedded art bytes unchanged. Actual browser appearance, mobile performance and deployment not independently verified.
- Visual twin weapons do not alter existing three-projectile boss attack; muzzle alignment and firing arc design are still deferred. Asset Lab's existing generic anchor overlay is not yet a precise representation of both boss mounts.

## Resume here: weapon mounting and firing arc design

Next planned task, when requested by owner: inspect current mountPosition, fire, drawMount, mechRender, hostile/boss assembly and targeting. Establish a shared mount transform and torso-relative angle rules before changing firing behavior. Present a concise proposal or inspectable prototype before applying gameplay changes; exact arc sizes, target selection behavior and body/torso rotation rules are not yet approved. Preserve player movement, autonomous aim, existing three-slot limit, art, enemy attack patterns and mobile performance. Test mount and projectile alignment and angles at wraparound, movement and rotation. Do not silently modify damage, rate of fire or enemy count.

## Deferred work / known limitations

- Weapon firing arcs: constrain side mounts relative to torso/upper-body rotation, with a third weapon above; coordinate design and combat implications separately. Current game still permits free weapon rotation.
- More mobile profiling: measure frame time during dense waves on actual Android. Enemy movement collision loops still use broadphase rejection rather than full dynamic partitioning; further optimization is possible if needed. Do not remove gameplay-relevant wreckage to improve FPS.
- Single-file HTML has layered historical function overrides and embedded art. Future code organization can be improved, but avoid a disruptive rewrite during art production.
- GitHub Pages publication is not guaranteed merely by a merge. Owner confirmed improved gameplay, but no automated device benchmark was performed.
- No canonical original high-resolution asset archive for all artwork has been verified. The live game's embedded sprites are the durable implementation reference.

## Handoff discipline

At the end of each meaningful task, replace the current status and next step here, record approved vs provisional decisions, link the new PR or commit, and disclose any missing tests/assets. The next chat should use this file rather than starting over.
