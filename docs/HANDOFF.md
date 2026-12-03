# IRONFALL — current handoff

**Last updated:** 2026-12-03  
**Playable build:** v0.11.13 COMBINED ARMS  
**Latest mobile UI change:** [dd3a1c4](https://github.com/breytont/IRONFALL/commit/dd3a1c43ea80c4eb2d9b9148c67e87b31511fdcd) — dash on left; source-only validation, device and Pages checks pending.
**Latest air support change:** [7669c19](https://github.com/breytont/IRONFALL/commit/7669c1986d6f4cfafe5b09a8770c3fefb77338ca) — independent radio requests and increased frequency.
**Previous combined-arms gameplay change:** [e7b0924](https://github.com/breytont/IRONFALL/commit/e7b0924faffb826cd0bc49d915931aa74c9036c3)  
**Repository:** [breytont/IRONFALL](https://github.com/breytont/IRONFALL) | [Play](https://breytont.github.io/IRONFALL/)

Read [AGENTS.md](../AGENTS.md), [ART_GUIDE.md](ART_GUIDE.md), [GDD.md](GDD.md) and [TDD.md](TDD.md) before making changes. This file is a working checkpoint, not a design specification.

## v0.11.13 — vegetation integration

- Owner authorized integration and independent evaluation of approved individual vegetation artwork. Cleaned alpha fringes and low-opacity shadows, preserved aspect ratios, and optimized 21 WebP textures to at most 112 px (153,746 bytes total). Exact runtime data and checksums archived in `assets/vegetation.js` and embedded in `index.html` to preserve standalone operation. High-resolution source artwork remains in the conversation; no new generations in this integration.
- 13 named vegetation families, including 11 gameplay families and 2 snow preview families. Deterministic spatial selection uses existing map ID, without consuming game RNG or changing generated prop counts, positions, radius, health, crushing limits, damage or collisions. Forest uses mixed broadleaf/conifers, city uses broadleaf/evergreen, desert uses arid/scrub/bare trees, industrial mixes dry/scorched/broadleaf, fortress uses hardy trees; port retains existing tree-to-crate conversion. Snow is inspection-only since no snowy map exists. No structure behavior/art changes.
- `drawVegetation` switches intact to associated wreck on existing `o.dead`, keeps original heading, centers aspect-preserved sprites within diameter 2r, and uses prior rendering if texture unavailable. Most families have matched debris; shrub, weathered spruce, scorched forms and light snow fir reuse nearest existing debris. A true flattened leafy shrub and dedicated scorched debris would be optional later refinements. Some sparse tree art has more visible open space than the circular collider; preserved gameplay intentionally. Both weapon destruction and crushing use the same debris state.
- [Vegetation Lab](https://breytont.github.io/IRONFALL/?inspect=vegetation&v=0.11.13) is available from hangar and chassis inspection, with biome filters, side-by-side intact/destroyed views, scale, rotation and collision guides. Snow previews use a snowy background. Local cleaned contact sheet reviewed visually; all 21 FNV-1a hashes verified, 19,200 deterministic assignment checks, 312 mock draw/geometry cases (156 destroyed), fallback and syntax checks passed. Existing gameplay and prior embedded art preserved; actual browser/mobile performance and Pages publication not independently verified.
- Next: owner gameplay evaluation of vegetation. Discuss owner-requested structure gameplay changes BEFORE generating or modifying building assets. Avoid further vegetation generation unless playtest identifies a deficiency.

## v0.11.12 — approved fixed gun emplacement integrated

- Owner approved generated fixed gun emplacement concept, separate rotating gun, stationary platform and dedicated wreck, and authorized integration. The live renderer now draws the approved base at existing body heading and the independent head at simulation aim; Asset Lab uses the same renderer. Native +X images share a centered bearing; aspect-preserving geometry keeps the base footprint near the existing collision radius of 24. The gun reaches approximately 31.2 world units from its pivot. Three cropped alpha WebPs archived in `assets/defensive-emplacement.json` (79×84 base, 84×61 head, 84×73 wreck, 8,122 bytes total before base64), with checksums. Intact assembled concept was used for visual alignment, not as a runtime sprite. Original full-resolution artwork remains in the originating conversation.
- Destroyed emplacements use the dedicated wreck at existing wreck base heading; baked broken barrel has a fixed relative angle. Crushed wrecks and missing/failed image fallback retain legacy rendering. Existing stats, spawn logic, targeting, projectiles, damage, collision, destruction and salvage unchanged. Existing projectile origin remains at collision radius, about 7 units inside the visual muzzle; no combat behavior adjustment.
- [Asset Lab](https://breytont.github.io/IRONFALL/?inspect=turret&v=0.11.12) now offers idle, turret traverse, fire, destroyed modes, independent base and aim controls, optional pivot/muzzle guides and three component images. Both scripts parse; 432 mock transform/draw cases, two fallback cases and three asset checksum verifications passed; previous artwork and gameplay source lines unchanged. Local static layered composition reviewed at multiple angles. Actual browser/device performance and Pages publication unverified.
- Defensive emplacements complete; all current enemy combat-unit art categories have received the overhaul. Next: review battlefield structures/environment and outstanding visual alignment/balance issues against current game, rather than regenerate approved units.

## v0.11.11 — approved specialist infantry integrated

- Owner rejected all procedural specialist overlays and explicitly required generated independent upper bodies referencing the approved rifleman; existing boots/gait were approved for reuse. Owner subsequently accepted four new overhead sprites, requested a commander recolor, approved bronze/gold commander markings, and explicitly authorized integration. All four specialist upper bodies now use their exact approved generated artwork, with no procedural equipment overlays. Rifleman raster and locomotion math are byte-identical to v0.11.10. Runtime alpha WebP variants are archived with native +X geometry and checksums in `assets/infantry-specialists.json` (leader 64×50, rocketInf 66×49, radio 61×57, mortar 65×51; total 7,382 bytes before base64). Original full-resolution PNGs were available in the originating conversation, not committed.
- `drawInfantry` is shared by combat and Asset Lab for all five infantry classes. Each uses the same boot image and approved constrained gait driven by actual displacement. Existing collision radii, stats, AI, spawn/formation behavior, damage, attack timing, projectile origins and wreck behavior unchanged. Rocket aim requests its existing lockAngle while preparing a shot; original dashed warning line retained. Radio call and mortar setup use subtle status rings, and existing strike warnings remain unchanged. Mortar art depicts carried mortar and round, not a separate deployed mortar animation. Visual muzzle/shot-origin discrepancy and brief aim lag remain as in the rifleman integration.
- All five selectable in [Asset Lab](https://breytont.github.io/IRONFALL/?inspect=rifleman&v=0.11.11); specialist sprite panels show the actual individual upper body and shared boot. Legacy rendering retained as fallback for unloaded/failed textures. Both scripts parse; all four optimized asset hashes matched local preparation, 160 mock draw cases, 10 cue cases, 20 displacement scenarios passed. Approved locomotion code and original large embedded art lines unchanged; relevant gameplay source lines unchanged. Static composition reviewed locally; actual browser/mobile playtest and Pages publication not independently verified.
- Next art task: defensive emplacements. Follow approved independent sprite workflow, preserve existing combat and warning behavior. Do not redo approved infantry.

## v0.11.10 — rifleman combat integration; specialist equipment review

- Owner approved Review 02 ("This is brilliant") and explicitly authorized combat integration and continuation of other infantry using the same appearance and movement. Rifleman (`inf`) now renders with the exact approved body/boot WebPs and shared `drawInfantry` / `infantryPose` in both combat and Asset Lab. Render-only pose state advances after existing simulation update and death sequence from actual position displacement, not time since spawn. Retain original AI, projectile origins, collision, stats, rewards and infantry wreck treatment; legacy raster fallback if decode fails. Visual aim can briefly lag actual shot direction during sharp turns due to approved rate limit; legacy bullets originate at collision radius 9 rather than the visual tip near 17.5. This is a known art/shot alignment limitation, not a change to gameplay.
- Four equipment candidates now available in Asset Lab: leader (rank insignia), rocket infantry (shoulder tube; original rifle remains in this candidate), radio operator (backpack and antenna), mortar (ammo backpack and separate preview-only deployable mortar). Exact rifleman base art and gait reused, role-specific equipment drawn as separate procedural overlays; not newly generated specialist raster art or final approval. Existing specialist combat art/AI remains unchanged. [Review](https://breytont.github.io/IRONFALL/?inspect=rifleman&v=0.11.10). Each uses actual role radius/speed in preview and the same walk/backpedal/sidestep/turn modes. Radio call/mortar deploy actions are illustrative only.
- Both scripts compile; 9,600 gait cases, 80 mock renderer cases and four displacement wrapper scenarios passed; existing large embedded raster/source lines and approved two infantry data URIs unchanged; original AI and update function bodies unchanged. Actual browser/device combat, Pages publication and sustained mobile performance unverified. Next: owner review specialist equipment; refine or generate individual specialist upper bodies as needed, then integrate all four with same renderer, preserve telegraphs and role behavior. Defensive emplacements follow.

## Rifleman Review 02 — natural gait, preview only

- Owner approved the look of Review 01 in Asset Lab but requested more realistic lower-body motion: no independent 360° hip spin, allow backwards travel while aiming at the threat. Review 02 limits hip/upper-body twist to ±35°, caps hip turn at 180°/s and upper-body turn at 300°/s, and uses short stationary pivot steps (80° per full gait cycle), smoothed forward/backward and lateral stride components, and speed-linked cadence. Backpedaling keeps feet facing the threat, sidesteps use lateral foot movement. A whole-person turn may still rotate through 360° in world space. Exact limits are provisional implementer choices, not biological absolutes. No speed, AI or firing logic changes.
- [Review 02](https://breytont.github.io/IRONFALL/?inspect=rifleman&review=02) includes Backpedal and Sidestep animation modes, movement direction and requested aim controls, turn preview, and optional heading indicators. The approved sprites and first combat script are unchanged. Both scripts parse; 9,605 numerical checks (angle bounds and wraparound, rates, stance spacing, forward/reverse/side modes, idle settle, pivot cadence). Visual/mobile and Pages checks not independently performed. Next: approve revised gait, promote shared renderer with actual movement displacement and existing aim, then specialist infantry. Review 01 below is historical.

## Rifleman Review 01 — preview only, assembly approval pending

- Owner approved the independently generated rifleman upper body and lower-body source sheet visually, then authorized assembling a walking/running review. The initial eight-frame assembled gait was mostly occluded by the torso; the candidate instead uses a mirrored boot extracted from the approved sheet, with short hip-to-foot connectors under the torso and symmetrical opposing steps driven by distance traveled. No new generation. Preview uses upper 64×49 and boot 24×19 alpha WebP, native +X; scale 26×19.9 and 7×5 world units at unchanged infantry radius 9. Independent movement heading and weapon aim; 60 world units per full stride cycle, amplitude scales to nominal speed 95, idle stance at zero speed. Values provisional, selected for readable motion.
- [Rifleman Asset Lab](https://breytont.github.io/IRONFALL/?inspect=rifleman&review=01). Walk/idle/fire/turn, pace, zoom, movement and aim headings, pause/step, component previews. Candidate code is confined to the Asset Lab script; first combat script is byte-for-byte unchanged. Both scripts parse, 480 geometry checks passed (opposed steps, bounded stride, zero speed). No combat integration, actual browser/device testing, or Pages verification yet. Original high-resolution PNGs are available in the originating chat, not archived in repository. Next: owner review of assembled gait; then promote shared renderer and derive leader, rocket, radio and mortar artwork. Defensive emplacements follow.

## Tank Review 01 — assembly approved and integrated

- Owner approved independently generated hull and turret components ("perfect"). Owner subsequently approved the assembly: "Tank looks good. Move on to the APC". [Inspect tank](https://breytont.github.io/IRONFALL/?inspect=tank&review=01). v0.11.4 calls the same approved drawTank in combat and uses the new hull in uncrushed tank wrecks; stats, projectiles and collision unchanged.
- Runtime assets archived in `assets/tank-review-01.json` and embedded as tankReviewHull (88×68) and tankReviewTurret (68×43) WebP; real alpha, native +X. High-resolution original PNGs supplied to owner in a separate archive, not in the repo.
- Candidate drawTank uses independent hull and turret rotations, hull-ring pivot at 48.8% width, turret pivot at 34.5% width and existing radius 25 muzzle. Asset Lab supports independent hull and turret angles, zoom, firing flash, hit radius and pivot markers. Both scripts parse; 72 mock geometry cases passed; existing embedded art unchanged. Real browser/Android and Pages publication not independently verified.
- Next atomic task: APC component generation and assembly review. Tank combat integration scripts parse; all existing sprite bytes and checked gameplay functions unchanged. Actual browser/device and Pages verification pending.

## APC Review 01 — assembly approved and integrated

- Owner reported APC missing in Asset Lab. Main already contained the preview and approved sprites; live Pages response and deployment status could not be verified. v0.11.5 adds visible build label, direct hangar APC REVIEW 01 button, explicit sprite loading/unavailable status, and a standalone [APC review](https://breytont.github.io/IRONFALL/apc-review.html) using the identical renderer and embedded assets. Owner subsequently confirmed the published review was visible and approved it.

- Owner approved the independently generated eight-wheel hull and separate rotating turret ("good proceed") after rejecting two composite-sheet generation results. Use only the independent sprites.
- Preview: [APC Asset Lab](https://breytont.github.io/IRONFALL/?inspect=apc&review=01). Native +X; optimized WebP hull 84×44, turret 60×38; runtime archive `assets/apc-review-01.json`. Original PNGs and runtime copies packaged separately for owner. Both assets verified against original runtime base64 checksums.
- `drawAPC` uses separate hull/turret heading, original radius 21 muzzle, a render-only rear ramp overlay, and preserved image proportions. Asset Lab deploy mode cycles the ramp; does not simulate infantry spawning. Both inline scripts parse; 216 mock geometry cases passed; all existing raster bytes and combat rendering unchanged. Actual browser, device and Pages verification pending.
- Owner approved the assembly and requested the next sprite. v0.11.6 uses the shared APC renderer in combat and the new hull for uncrushed wrecks; ramp follows phase 1 (opening during initial 0.23 s, open during unloading, closes when unloading ends). Passenger spawning, collisions, stats and projectile behavior unchanged. Both scripts parse; original art bytes and checked gameplay functions unchanged. Live combat/device and Pages checks pending. Light reconnaissance vehicle completed in v0.11.7; see checkpoint below.

## Light reconnaissance vehicle — approved and integrated

- Owner approved individual hull and turret and explicitly requested direct combat integration. Use those exact independent components; the unnecessary generated composite is not used. Native +X, alpha WebP 72×42 hull and 52×34 turret, runtime archive `assets/light-review-01.json`, embedded keys lightReviewHull and lightReviewTurret. Original PNGs archived separately for owner.
- v0.11.7 uses drawLight for combat and [Asset Lab](https://breytont.github.io/IRONFALL/?inspect=light&v=0.11.7), independently rotates hull/turret, preserves aspect and existing muzzle radius 16, uses new hull in uncrushed wrecks. Legacy art fallback retained. Both inline scripts parse; 144 mock geometry checks passed; runtime asset checksums match; prior raster bytes and checked gameplay functions unchanged. Actual device combat and Pages deployment not independently verified.
- VTOL completed in v0.11.8; see current checkpoint. Continue individual component workflow. No changes to gameplay balance or pending enemy tiers.

## VTOL gunship — approved and integrated

- Owner corrected the initial design: stationary rings must be part of the body, and only the blades/hub rotate. Owner approved the independently isolated airframe and three-blade rotor reference derivatives and explicitly requested direct combat integration. Original transparent PNGs retained in the owner archive; optimized alpha WebP assets (61×100 airframe, 32×32 hub-centered rotor) archived in `assets/vtol-review-01.json`, keys vtolReviewBody and vtolReviewRotor. Body rotated to native +X; rotor padded about the actual hub before resizing.
- v0.11.8 uses drawVTOL for combat, crash visuals, stopped-rotor uncrushed wrecks and [Asset Lab](https://breytont.github.io/IRONFALL/?inspect=vtol&v=0.11.8). Blade instances counter-rotate at 24 radians/s behind stationary ring openings; existing bank, bob, shadow and crash-scale inputs retained. Visual wingspan 2.6r vs legacy 2.2r for proportions, collision radius remains 24. The existing aircraft movement heading and independently aimed projectile direction are preserved; nose gun art can therefore differ from projectile direction during orbiting. Airstrike jet art/logic unchanged. Legacy fallback remains.
- Both inline scripts parse; 216 mock renderer geometry cases passed, source alpha and asset checksums verified, prior embedded sprite bytes and checked gameplay functions unchanged. Assembled static image inspected locally. Full browser/device playtest, GPU performance and Pages deployment remain unverified. User is deferring visual reviews until later.
- Next atomic task: infantry and specialist sprites, define role-readable silhouettes before generating isolated assets. Defensive emplacements follow. Pending enemy tiers, boss support, and late-game balance remain separate gameplay tasks.

## Enemy mech alignment — v0.11.9

- Owner observed detached, overly wide and misaligned legs on standard hostile mech and Siege Colossus, and requested correction before infantry. The recolor pipeline previously flipped both donor legs in X, reversing the toes relative to the +X torso. Donor pairs also had unequal silhouettes. Now uses the existing left Longbow/Bastion leg as each pair's canonical sprite and mirrors Y for the right leg, preserving the toes' +X direction. No new source art or modifications to approved player artwork.
- Stance centers narrowed from ±17.2 to ±13.5 (hostile) and ±23 to ±17.5 (boss), 22%/24% reduction; matching leg dimensions 32×11.4 and 36×18.5 in local space. Legs moved slightly forward, and stride amplitude reduced to 3.2/3.6. Lower chassis and short articulated hip links follow gait/leg heading, independent of torso. Uncrushed mech wrecks now preserve the full corrected leg/torso assembly rather than stretching the torso alone. Asset Lab adds amber hip markers under Mount / muzzle anchors.
- Both scripts compile; 722 geometric gait checks passed (symmetric centers, alternating stride, nonoverlap, hip positions within leg rectangles, at least 1.92 local units of leg rectangle beyond aligned torso bounds). Source raster bytes, checked AI and weapon/muzzle functions unchanged. Actual alpha overlap, full browser/device visual review and Pages publication not independently verified; user has deferred game review. Next: infantry and specialist sprites; no gameplay changes authorized.

## Last owner feedback

- Tank assembly approved. APC is next: independent troop carrier hull, compact remote weapon station, and rear deployment door/ramp; same faction colors, distinctly lighter silhouette. No gameplay changes authorized.

- Owner noticed infrequent airstrikes and requested removal of the one-pending-strike restriction before resuming sprites. v0.11.3 removes the global radioAI pending-strike gate, lowers call time to 1.8 s, sets base cooldown to 7.5 s with wave scaling down to 5.5 s and ±15% variation, adds radio contacts on waves 4–12 (2/3/4/5 minimum as waves progress, including special waves). Keeps 3.6 s warning, blast radius, damage and radar/jammer behavior unchanged. Both scripts parse; 1,800 synthetic grouped plans and deterministic 60 s four-radio simulation passed (16→32 impacts, up to four concurrent; radar jam zero; old pending-strike gate prevented new call, new one allows it). Actual combat balance and Android/Pages verification pending. Next art remains tank hull/turret review; no sprite changes.

- Owner requests mobile dash on the left and a return to sprite development. v0.11.2 moves the button to the left, 100 px above the bottom to leave room for weapon HUD; floating joystick, pointer handler and combat behavior remain unchanged.
- Both enemy mech assemblies were provisionally approved; no specific next art asset was previously locked. Proposed next review: conventional enemy vehicle sprites (tank hull/turret first), retaining approved mech art and using individual components with live-renderer review before final merge.
- Previous pending gameplay feedback: boss waves need support, varied enemy tactics (especially mech dashes), advanced radio operators, enemy tiers and late-game balance across chassis. Airstrike frequency addressed in v0.11.3; advanced radio tiers remain pending. These are not implemented by the mobile layout fix.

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
| Combined-arms formations | Implemented in v0.11.1; actual playtest pending |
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

## Resume here: formation playtest

1. Collect owner feedback on v0.11.1, especially the feel of large infantry contacts, wave 4+ armor/infantry groups, wave 5+ APC/VTOL support and dedicated special waves.
2. If formations disperse too quickly or create unfair difficulty spikes, tune packet grouping, initial offsets or intervals before adjusting stats/rosters; only add persistent escort tactics after a demonstrated need. Keep the aiming/torso system and accepted baseline balance intact.
3. Check dense-wave performance on Android and close-range muzzle/cover interactions. Continue later campaign refinement, progression, and visual polish only as requested.

## Deferred work / known limitations

- Owner likes current firing arcs and torso speed; do not change without evidence or request. Check close-range muzzle/cover interactions and actual mobile frame time. Formation difficulty and cohesion still require actual playtesting.
- More mobile profiling: measure frame time during dense waves on actual Android. Enemy movement collision loops still use broadphase rejection rather than full dynamic partitioning; further optimization is possible if needed. Do not remove gameplay-relevant wreckage to improve FPS.
- Single-file HTML has layered historical function overrides and embedded art. Future code organization can be improved, but avoid a disruptive rewrite during art production.
- GitHub Pages publication is not guaranteed merely by a merge. Owner confirmed improved gameplay, but no automated device benchmark was performed.
- No canonical original high-resolution asset archive for all artwork has been verified. The live game's embedded sprites are the durable implementation reference.

## Handoff discipline

At the end of each meaningful task, replace the current status and next step here, record approved vs provisional decisions, link the new PR or commit, and disclose any missing tests/assets. The next chat should use this file rather than starting over.
