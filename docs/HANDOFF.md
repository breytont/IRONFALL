# IRONFALL — current handoff

**Last updated:** 2026-12-02  
**Playable build:** v0.10.7 MOBILE PERFORMANCE  
**Last gameplay commit at documentation baseline:** [68cd4a28](https://github.com/breytont/IRONFALL/commit/68cd4a28f33b178bf69ba0fc96db4de9f5904c8d)  
**Repository:** [breytont/IRONFALL](https://github.com/breytont/IRONFALL) | [Play](https://breytont.github.io/IRONFALL/)

Read [AGENTS.md](../AGENTS.md), [ART_GUIDE.md](ART_GUIDE.md), [GDD.md](GDD.md) and [TDD.md](TDD.md) before making changes. This file is a working checkpoint, not a design specification.

## Last owner feedback

- All five player chassis are visually approved. Bastion was the last approved player mech, completed in v0.10.6.
- v0.10.7 was requested because combat and intermittent general slowdown occurred on Android. The owner reports the new build feels quite a bit better.
- The owner wants to return to art after creating persistent project documentation to prevent drift between chats.
- Standard enemy mech is the next artwork task. A standalone charcoal/gunmetal torso with muted red markings was generated in the follow-up chat. The owner agreed to proceed with the workflow; do not treat a casual acknowledgment as final assembled-art approval.

## Current status

| Area | Status |
| --- | --- |
| Core gameplay, campaign, shop, meta research, destruction | Implemented; tuning ongoing |
| Wraith, Vanguard, Longbow, Kodiak, Bastion artwork | Approved and integrated |
| Weapons and basic battlefield/enemy sprites | Implemented; refinement remains possible |
| Standard enemy mech | Existing placeholder raster components in game; final art in progress |
| New hostile torso concept | Generated in chat, not committed or integrated; original PNG may need to be attached again |
| Siege Colossus boss | Existing placeholder components; final dedicated art not approved |
| Asset Lab | Implemented for five player chassis; extend for hostile/boss inspection as needed |
| v0.10.7 mobile optimization | Merged via [PR #10](https://github.com/breytont/IRONFALL/pull/10); user reports improvement |
| True weapon firing arc restrictions | Agreed direction; deferred, not implemented |
| Final balance/presentation | Later work |

## Latest enemy art checkpoint — review only

- Review 02: owner reported that the legs were backwards and the gray was too light. Corrected the preview's existing leg sprites by reversing their horizontal orientation and reducing the gray brightness multiplier from 0.68 to 0.43; muted red accents also darkened. No new generated assets used, torso unchanged. Preview code committed as dcdf948. Syntax checked; visual approval and actual Pages rendering remain unverified. Main gameplay index.html unchanged.

- Rejected generated leg images: they showed upright/front or oblique legs instead of the required overhead footprint. Do not reuse them or generate additional composite sheets.
- A separate [hostile Asset Lab candidate](https://breytont.github.io/IRONFALL/preview/hostile.html) uses the existing Longbow leg silhouettes with an alpha-preserving charcoal/red palette conversion, the previously generated hostile torso (trimmed and rotated +X, 80-pixel review copy), and the existing autocannon. It loads a modified copy of the current game into an isolated preview, not the production game. Candidate proportions and mounts are provisional. The original high-resolution torso is still not archived in the repository.
- Preview and patched inline scripts passed syntax validation; actual browser appearance and Pages publication have not been independently verified. Owner visual approval is pending. Inspect this candidate first, fix only the offending geometry/placement/palette, and then integrate if approved. Do not re-generate the torso or legs by default.

## Resume here: enemy mech art

1. Inspect live v0.10.7 and the current hostile renderer/configuration. Review the approved Longbow/player assets as visual reference. Do not regenerate player mechs.
2. Retrieve or ask for the already-generated enemy torso PNG if it is not available in the current session. The source file was generated as a standalone image with transparent background, charcoal armor, red angular identification stripes, weathered cream angular faction crest, amber lights and symmetrical arm mounts. Its file was named a_top_down_isolated_png_style_concept_art_of_a_fu.png. It is **not a repository asset** as of this checkpoint. Do not falsely claim access to it.
3. Review the current candidate's exact approved Longbow leg silhouettes, recolored to match hostile art. If they need replacement, create matching left and right legs as individually generated, true-overhead modules. Preserve silhouette, metal finish and directional orientation. Do not reuse an oblique pair, crop them from a full mech, or place them too far behind the torso.
4. Inspect the existing weapon sprites first. Reuse a compatible autocannon if it fits the enemy identity; only generate a dedicated weapon if necessary. Mount weapons at arm positions below the upper body.
5. Assemble in Asset Lab or an equivalent preview using the live renderer, not a separate mock that conceals in-game geometry. Verify neutral/rotated/walking/firing views, muzzle and collision alignment. Present the assembled result to the owner for approval.
6. After approval, integrate into a scoped feature branch, validate and merge; update the art guide, changelog and this file. Then proceed to dedicated boss art.

Do not combine this art task with a major mechanics refactor or the deferred firing-arc change.

## Immediate acceptance criteria

- True top-down view, no perspective drift, no floating or trailing legs.
- Clear hostile identification through palette and silhouette; still consistent with the player art family.
- Modular torso, leg L/R and weapon rendering; correct forward axis and transforms.
- Collision radius, damage, spawn logic and mobile performance unchanged.
- In-engine preview at actual combat scale; owner approves before main merge.

## Deferred work / known limitations

- Weapon firing arcs: constrain side mounts relative to torso/upper-body rotation, with a third weapon above; coordinate design and combat implications separately. Current game still permits free weapon rotation.
- More mobile profiling: measure frame time during dense waves on actual Android. Enemy movement collision loops still use broadphase rejection rather than full dynamic partitioning; further optimization is possible if needed. Do not remove gameplay-relevant wreckage to improve FPS.
- Single-file HTML has layered historical function overrides and embedded art. Future code organization can be improved, but avoid a disruptive rewrite during art production.
- GitHub Pages publication is not guaranteed merely by a merge. Owner confirmed improved gameplay, but no automated device benchmark was performed.
- No canonical original high-resolution asset archive for all artwork has been verified. The live game's embedded sprites are the durable implementation reference.

## Handoff discipline

At the end of each meaningful task, replace the current status and next step here, record approved vs provisional decisions, link the new PR or commit, and disclose any missing tests/assets. The next chat should use this file rather than starting over.
