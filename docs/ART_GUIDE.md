# IRONFALL — Art direction and production guide

**Status:** Living, mandatory continuity reference. Baseline: v0.11.0 (2026-12-02).  
**Owner-approved workflow:** the successful Longbow component-by-component process.  
See [HANDOFF](HANDOFF.md) for the current pending asset and [TDD](TDD.md) for the renderer.

## 1. Visual direction

The game is gritty, grounded military sci-fi: weathered painted metal, realistic armor panels, exposed hydraulics, vents, bolts, functional machinery and plausible conventional armaments. Use restrained military colors, scuffs, small markings and subtle lights. Do not drift toward cartoon/chibi, glossy toy, exaggerated neon, fantasy armor or elaborate nonfunctional ornament.

Perspective is **true orthographic top-down (90 degrees overhead)**, not isometric, three-quarter, tilted top-down or a front view with the top visible. All sprites must agree on viewpoint, lighting, material and scale. A leg showing mostly its front/side is not an acceptable overhead leg just because the body is overhead. Favor clarity at normal gameplay zoom over decorative microdetail.

Use strong silhouettes and a modest palette to distinguish chassis and enemy factions. Existing art is the primary visual reference. For example Bastion is bulky heavy siege armor in olive/gunmetal with hazard markings and distinctive identification; do not blindly apply its markings to every mech. The new enemy torso concept uses charcoal/gunmetal, muted red identification stripes, cream angular crest and amber indicators. Enemy faction markings are a current art direction, not additional lore or gameplay.

## 2. Approved player roster / actual sprite IDs

| Chassis | Runtime ID | Approved art status |
| --- | --- | --- |
| Wraith | scout | Complete, integrated |
| Vanguard | assault | Complete, integrated |
| Longbow | marksman | Complete, integrated; gold-standard process |
| Kodiak | breacher | Complete, integrated |
| Bastion | heavy | Complete, integrated in v0.10.6 |
| Standard enemy mech | hostile (enemy gameplay ID mech) | Review 02 provisionally accepted; integrated in v0.10.8 |
| Siege Colossus | boss | Review 01 provisionally accepted; integrated in v0.10.9 |

Do not redesign or regenerate approved player components unless the owner asks. Use live embedded art and Asset Lab to recover the actual appearance. Any standalone concept sheet is secondary to the actual integrated, approved result. The existing weapon sprites, infantry, vehicles, terrain and environmental sprites are available as stylistic references; do not infer that every one has final approval.

## 3. Required production workflow — do not vary it per chassis

For standard enemy Review 02, the owner provisionally accepted recolored and horizontally reversed approved Longbow leg silhouettes after multiple generated-leg perspective failures. Reusing verified geometry is an acceptable fallback, not permission to disregard direction or silhouette. The original failure mode was generating an attractive assembled image, attempting to cut pieces from it, then repeatedly regenerating when legs did not match the overhead angle. The Longbow process avoided that.

### A. Prepare

- Read the current art guide and handoff. Inspect the nearest approved chassis/components in the game, including the actual orientation used by the renderer.
- Define role, silhouette, palette, front direction, mounting points, size relative to existing units and which components already exist. Record the reference and task in the handoff if needed.
- Choose a consistent native image heading before generating. Current runtime angle zero is +X (right); if a generated source faces up, rotate the source consistently before integration. Do not compensate for an inconsistent camera view by stretching the asset.

### B. Generate components independently

Generate the torso/upper body **by itself**, centered with transparent background, with no legs or attached guns. Preserve clean edges, shoulder attachment geometry, material, identification and intended silhouette. Inspect it.

Generate a left and a right leg independently as overhead components consistent with the approved torso. Symmetric design can use a deliberate mirror if appropriate, but inspect handedness, lighting and markings. Each leg must show credible foot/hip mechanics from directly above. Legs should naturally attach beneath/alongside the body, not trail behind like a tail. Make or reuse the matching weapon as a separate transparent component; check its muzzle and attachment orientation.

Do not generate a composite mech then cut out its legs or weapons as a substitute. Do not repeatedly regenerate the entire asset to fix one part. If one component is wrong, fix that component while keeping the approved ones intact. A labeled assembly/contact sheet may be useful only after individual components exist.

### C. Prepare production images

- Preserve original transparent PNGs at working resolution where possible, plus optimized WebP/runtime versions. Alpha must be real transparency, not a checkerboard or solid backdrop. Remove unwanted margins/background but retain enough room for parts; avoid baked drop shadows that rotate incorrectly.
- Scale consistently against other chassis; do not use a generic common width/height if it distorts proportions. Record actual pixel dimensions, runtime draw dimensions, pivots, native heading and weapon mount/muzzle offsets.
- Name runtime keys using existing conventions: hostile_body, hostile_legL, hostile_legR; boss_body, boss_legL, boss_legR; weapon keys match the existing weapon IDs. Keep source and runtime art distinct. If originals are not available in the repo or current chat, explicitly disclose the missing source rather than claiming it is saved.
- Use compressed runtime art sized for in-game display and inspection. Check alpha and visual quality at real combat scale before enlarging textures.

### D. Assemble in live renderer / Asset Lab

Use mechRender, drawMount, playerMountAt/enemyMechMounts and muzzlePoint; inspect the actual compositing and gait used in combat. The torso is now independent of leg heading; arm mounts are relative to torso and clamped to ±75°, with optional 360° top slot. Current player layering: shadow, legs, side/arm weapons below body, torso, optional third weapon above body. Enemies use the same shared mount geometry for visual and projectile origins; preserve this alignment, including both boss guns. Do not introduce firing arc restrictions while changing art unless separately authorized.

Preview standing, walking, turning, firing, different body and weapon headings, lighting and zoom. Show real collision radius and mount/muzzle anchors. Check limbs connect while gait moves, shadows and rotations make sense, and weapon tips align with projectile origins. Confirm actual gameplay view as well as a high-zoom inspection. Include a side-by-side with an existing mech if scale/identity is uncertain.

### E. Approval and integration

Show the assembled live-renderer result to the owner and obtain approval before final art merges. If feedback identifies angle or position drift, fix only the offending component/anchor and present the corrected preview. Do not substitute verbal assurance for an inspection. Then integrate into a scoped feature branch, verify game behavior and mobile performance, review PR and merge. Record the approved art, relevant commit, any source file location, and next task in HANDOFF. No unrelated balance or gameplay changes.

## Urban concrete kit — implemented v0.11.20

22 named runtime components in `assets/urban-atlas.json`, source kit retained in originating conversation. Concrete field and independent trim/corners; office skylights/housings, apartment terrace and warmer tint, shared HVAC/decals; concrete spall, directional breach overlays, exposed collapsed frame, debris joins and flattened rubble. `drawUrban` uses shared footprint/state contract, not standalone buildings; existing warehouse renderer unchanged. Inspect office and apartments in unified Asset Lab. Runtime max 32px; high-zoom softness and residual rubble-grid seams are review items. No final art for other structure families yet.

## Warehouse kit — implemented v0.11.18
Approved source artwork is preserved in the originating conversation; 40 named components are archived at runtime resolution in `assets/warehouse-atlas.json` and embedded in the game. Use the live shared `drawWarehouse` renderer and [Structure Lab](https://breytont.github.io/IRONFALL/?inspect=warehouse&v=0.11.18) as reference. Continuous roof field, separate perimeter and mitered corners, roof props, entry/loading attachments, six light damage marks, four heavy breach pieces, ruin foundations/frames/walls, four torn-roof directions and four rubble pieces. Seed-stable variations, no baked standalone perimeter on interior cells, no collision changes. Runtime 40px maximum per component, compressed atlas; visible high-zoom softness and square rubble seams remain review items. Other families retain provisional art until their own kits are approved.

## Connected structure art (owner-approved direction)

Use the v0.11.17 connected footprint and N/E/S/W perimeter/exposed-edge masks as the contract. Do not generate complete square standalone buildings for every section. Start with warehouse. A common seamless roof field, independent edge strips and corner joins must read as one roof across cells. Keep repeating lines aligned to the local grid and distribute roof hardware deterministically across the whole footprint. Isolate transparent overlays (cracks, scorch/puncture, roof holes, wall/edge/corner breach) and destroyed center/edge/corner sections with matching foundations, exposed interiors, standing shell fragments and low crushed rubble. Use rotated variants only when texture direction and lighting allow. No baked ground or per-cell cast shadows. Match intact, damaged, heavily damaged, collapsed and flattened states to the same footprint and align neighboring pieces; use shared renderer for both combat and Structure Lab. Phase-one visuals are temporary procedural art, not accepted final assets. Review warehouse continuity and state transitions before expanding to office/apartments, bunker and rural/desert sets. Preserve objective-specific art/mechanics until separately addressed.

## 4. Art acceptance checklist

- [ ] Directly overhead across all parts; no perspective mismatch.
- [ ] Readable silhouette, coherent color/material/lighting, consistent with role and faction.
- [ ] Separate alpha-bearing torso, left/right leg and reusable weapon components.
- [ ] Legs correctly placed, attached and animated; no backward drift or floating parts.
- [ ] Correct mount layering, heading, weapon/muzzle and collision alignment.
- [ ] Preview with existing live renderer at multiple angles, walk/fire and combat scale.
- [ ] No visual loss or unnecessary load on mobile Performance mode.
- [ ] Owner approval recorded before final-art merge.
- [ ] Source availability and runtime asset keys documented; tests and blockers disclosed.

### v0.11.13 — vegetation library integrated

Owner approved individual vegetation pairs and rejected isometric multi-asset sheets. Keep strict overhead perspective, isolated crowns and debris, no baked background or cast shadow, consistent muted painterly palette. Clean alpha fringe and preserve aspect ratio. Source-size variation is acceptable at normal gameplay scale. The runtime archive `assets/vegetation.js` contains 21 cleaned 112px-max textures and checksums; it is also embedded in the standalone HTML. Use `drawVegetation` in both combat and Vegetation Lab, map-specific deterministic family selection, matching destroyed sprites where available. Reused shrub/scorched/spruce debris is a documented compromise. Snow art is preview-only until a snow sector is authorized. Do not alter structures until the owner has explained gameplay changes.

### v0.11.12 — fixed gun emplacement approved

Owner approved separate overhead stationary base, rotating gun and destroyed artwork. Keep the base fixed at its body orientation, rotate only the gun at simulation aim around the center bearing. Dedicated wreck is a single baked broken assembly aligned to the base; retain generic crushed wreck. All three approved runtime textures and draw geometry are archived in `assets/defensive-emplacement.json`. The combined concept was a visual alignment reference only. Shared combat/Asset Lab renderer; preserve collision radius 24 and existing AI/attack behavior. Do not regenerate approved emplacement or infantry artwork.

### v0.11.11 — all infantry approved

Owner rejected procedural equipment overlays. Use individual generated, 90° overhead upper-body sprites referencing the original rifleman; only the existing boots and locomotion are reused. Approved final squad leader has bronze/gold markings with cream chevrons, rocket infantry has a purpose-built launcher, radio operator has a backpack/antenna and handset, mortar crew has a carried mortar tube and rounds. All four are integrated in combat and Asset Lab, with individual aspect-preserving pivots; `assets/infantry-specialists.json` is the optimized runtime art archive. Preserve all five approved designs. No separate deployed mortar animation was approved or created. Full-resolution source PNGs remain in the originating conversation.

### v0.11.10 infantry integration checkpoint

Rifleman Review 02 approved and integrated. Exact approved torso and boot imagery now shared in combat and Asset Lab; each rifleman uses actual displacement to animate. Four specialist equipment candidates use the identical base armor and gait with procedural equipment overlays pending visual approval. They are not final standalone generated specialist sprites; rocket candidate still carries base rifle. Refine role-specific upper body/equipment without regenerating accepted common boots, and preserve existing AI, action cues and stats. Legacy infantry wrecks unchanged.

## Infantry locomotion rule (owner direction)

Use reusable lower-body art across infantry roles. Upper body aims at the threat; the hips must not independently spin 360° relative to it. Use backpedaling for rearward travel, lateral steps for strafing and short foot repositioning during standing turns. Review 02 candidate uses ±35° torso/hip twist, maximum hip 180°/s and upper-body 300°/s, distance-linked cadence, and gradual stride blending. These numerical values are provisional visual tuning, not a gameplay speed or aim restriction. A whole-person turn in world space is allowed. For combat integration, derive gait from real displacement, retain existing AI and projectile behavior, and keep the preview renderer shared. Do not transfer mech leg rotation rules to infantry.

## 5. Next art tasks

Both enemy mech assemblies are provisionally accepted and integrated. The Colossus uses a distinct torso, reversed/darkened Bastion overhead legs and twin heavy weapons. Keep both assemblies stable unless the owner requests refinement; original high-resolution torso files remain unarchived. Further art work should be based on in-game readability and owner feedback, not a blanket replacement pass.


Tank Review 01: hull, turret and assembled Asset Lab preview approved; integrated in combat and uncrushed wreck rendering in v0.11.4. Native +X, 88×68 and 68×43 WebP, independent hull/turret rotation, same radius-25 muzzle. Do not replace the shared legacy turret used by other vehicles. [Review](https://breytont.github.io/IRONFALL/?inspect=tank&review=01). APC next: independently generated hull and weapon station; separate rear deployment detail as needed. Preserve existing passenger logic.


## APC Review 01 — component approval received

- Owner approved the independently generated eight-wheel hull and separate rotating turret ("good proceed") after rejecting two composite-sheet generation results. Use only the independent sprites.
- Preview: [APC Asset Lab](https://breytont.github.io/IRONFALL/?inspect=apc&review=01). Native +X; optimized WebP hull 84×44, turret 60×38; runtime archive `assets/apc-review-01.json`. Original PNGs and runtime copies packaged separately for owner. Both assets verified against original runtime base64 checksums.
- `drawAPC` uses separate hull/turret heading, original radius 21 muzzle, a render-only rear ramp overlay, and preserved image proportions. Asset Lab deploy mode cycles the ramp; does not simulate infantry spawning. Both inline scripts parse; 216 mock geometry cases passed; all existing raster bytes and combat rendering unchanged. Actual browser, device and Pages verification pending.
- Assembly approval pending. Next: after approval, use the shared APC renderer in combat with ramp tied to existing phase 1; retain other vehicles, passenger spawning, collisions, stats and projectile behavior. Light vehicle follows.


APC Review 01: owner approved assembled preview; v0.11.6 integrates shared renderer in combat and uncrushed wrecks. Ramp follows actual deployment phase; passenger mechanics unchanged. Next: light reconnaissance vehicle, compact four-wheel hull and separately generated light weapon station; strictly overhead, native +X, same faction colors.


Light reconnaissance vehicle: independently generated four-wheel hull and turret explicitly approved for direct integration by owner. v0.11.7 shares drawLight between combat and Asset Lab; native +X, 72×42 and 52×34 WebP, radius-16 muzzle, separate angles. Uncrushed wreck uses new hull. Do not use the generated composite or generate another unnecessary assembled image. Next: VTOL true overhead individual sprite(s), no concept sheets.


VTOL v0.11.8: owner-approved transparent airframe with stationary integrated duct housings plus one isolated three-blade/hub sprite reused twice. For tightly fitted aircraft assemblies, an approved full aircraft reference may establish geometry before isolated components are made. Native +X body 61×100; rotor 32×32 padded around actual hub. Shared drawVTOL renders counter-rotating blade instances behind fixed airframe, preserved existing flight and crash presentation, and stopped blades for wrecks. Never rotate the surrounding rings. Next: infantry and specialists, then defensive emplacements. Owner requested direct integration and deferred in-game visual review.


### Enemy leg alignment revision (v0.11.9)

Owner requested narrower, aligned legs for standard enemy and Siege Colossus. Supersedes earlier reversed-leg notes: use canonical left Longbow/Bastion donor leg, preserve +X toes and mirror only Y for the right side; existing recolor preserved. Stance centers ±13.5/±17.5, matched aspect and shorter stride. Lower hip linkage follows body and moving leg anchors. Shared combat/Asset Lab renderer; amber markers show hips. Existing weapons and player art unchanged. Actual visual acceptance pending owner review.

## Military bunker kit — implemented v0.11.21

Owner-approved concrete/olive armored family. Keep roof texture independent of outer walls and corners; place blast doors/firing apertures on true exterior faces, and antenna/vents/hatches/fans deterministically. Use cracked concrete and exposed rebar in heavier states; ruin shell edges only where adjacent to a live roof or at the exterior. Flatten to low rubble. 14 runtime components archived in `assets/bunker-atlas.json`; compact 48px main tiles may appear soft at high preview zoom. Remaining rural/adobe/workshop families are provisional. Do not alter existing material resistance merely to match artwork.

## Damage decal rule (v0.11.22)

Surface-only bullet holes and laser burns belong to stage 1 (Damaged). Suppress them at stage 2 and beyond rather than painting them over structural holes or exposed interiors. Use the shared `structureSurfaceDecals(stage)` predicate for future building families. Structural cracks and cause-specific blast/impact breaches can remain.

## Rural houses — v0.11.23

Use extracted overhead roof fields and interior samples, never the oblique complete buildings from either generated sheet. Shared ridge, perimeter eaves, terracotta tiles and matching timber/masonry damage. Nine compact components archived in `assets/rural-atlas.json`. Alternate slate/metal roof materials and agricultural scenery are not integrated. Surface decal rule applies. Adobe and workshop remain provisional.

## Adobe/desert buildings — v0.11.24

Use independent overhead plaster fields, parapets, dome, access hatch and stairs from approved concept, not angled complete buildings. Cracked plaster, exposed timber and earthen masonry rubble distinguish adobe from concrete and tile. Eleven compact components archived in `assets/adobe-atlas.json`. Market scenery not integrated. Surface decal rule applies. Workshop remains provisional.

## Industrial workshops — v0.11.25

Use independent overhead corrugated rusted roof, thin steel perimeter, skylight, exposed steel platforms and matching torn metal damage. Reuse warehouse equipment rather than duplicating it. Twelve archived components in `assets/workshop-atlas.json`, eleven used; gray roof crop held in reserve to avoid mismatch with rusty destruction. No oblique façades or extra scenery. Surface decal rule applies. All seven building families now have raster art; gameplay review still pending.

## Environmental storage (v0.11.29)

Use roof-only overhead container crops, not oblique complete boxes. Six components archived in `assets/storage-atlas.json`. Red intact/damaged roof; collapsed source wreck differs in color; pallet/crate darkened damage and generic rubble provisional. Existing circular crate collision. Finish fuel/equipment, barriers/fences, utilities and vehicles before combat VFX and projectiles.

## Fuel and industrial equipment (v0.11.30)

Seven overhead crops in `assets/industrial-props-atlas.json`. Tank roof intact/punctured/wreck; equipment ventilation, pipe and machinery, darkened intermediate state and shared debris. Existing fuel hazards and circular crate collision. No combat effect changes. Next barriers/fences/gates, utilities and parked vehicles.

## v0.11.31 — Barriers, fences and gates

- Eleven independently cropped, depth-compressed sprites from the existing environmental sheet, 116×88 alpha WebP, archived in assets/barriers-atlas.json and embedded. Concrete, sandbags, HESCO, fence and static gate panels with damage/wreck variants. Sandbag/HESCO destroyed states reuse darkened damaged crops; fences/gates use darkening for intermediate damage. Compact artwork and circular crate collision remain provisional; no opening gate mechanic or continuous fence collision.
- Discrete cover runs in urban/industrial/fort districts, existing roads and prior props preserved. 360 seeded map comparisons, 6548 new prop clearance checks, 60 mock renderer cases; both scripts parse. Actual browser/mobile/Pages not verified. Asset Lab: ?inspect=barriers.
- Next: utilities/infrastructure, parked vehicles, then explosions/impacts, then projectiles. Mortar pivot deferred.


## v0.11.32 — Utilities and infrastructure

- Six extracted utility types plus a fallen-pole crop, 100×64 alpha WebP, archived in assets/utilities-atlas.json and embedded. Source tall fixtures are near-frontal, compressed to short projected silhouettes rather than true overhead art; compact sprites are provisional. Intermediate damage darkens art, dead poles lie sideways and other dead fixtures use existing industrial debris. Existing crate HP, crushing and collision rules; no power network, electrical hazards or lighting mechanic changes.
- Sparse utilities at district edges and settlement corners; existing roads, parking, prior props, terrain and district layouts unchanged in all 360 seeded comparisons. 9045 utility clearance checks and 216 mock render cases passed, both scripts parse, prior image payloads preserved, atlas transfer hash 43af2633. Real browser/mobile/Pages unverified. Shared Asset Lab: ?inspect=utilities.
- Next: parked vehicles and wrecks, then explosions/impacts, then projectiles. Mortar pivot deferred.


## v0.11.33 — Parked vehicles and wrecks

- Seven separately cropped sprites from the existing environmental sheet: pickup, sedan, van, cargo truck and three civilian wreck variants. Native +X, 88×72 alpha WebP atlas archived in assets/vehicles-atlas.json and embedded. Existing city parking props gain varied art; 22 new static vehicle props per six-map seed (7 coast, 7 industrial, 8 fort) on marked parking. Existing crate HP, destruction and crushing rules; dead props are nonblocking. Intermediate damage uses darkening; civilian wrecks share generic car shells; cargo truck wreck is a darkened intact truck pending matching destroyed art. No pre-wreck placement occurred in tested city seeds because existing cars occupy clearance space.
- Both scripts parse; 360 seeded comparisons preserve roads, terrain, districts, parking and original prop geometry/state; 1320 additional vehicle clearance/placement checks and 48 mock renderer cases passed. All 29 existing embedded image strings preserved. Actual browser/Android/Pages not verified; visual approval pending. Shared Asset Lab: ?inspect=vehicles.
- Next: explosion and impact art, then projectile art; mortar pivot remains deferred.


## v0.11.34 — Explosions and impact effects

- Extracted 31 frames from the existing v0.11.28 environmental effects sheet: 9 large blast, 8 small blast, 7 bullet/energy impact, 7 explosive ground impact. Removed charcoal background, aligned each family on a common anchor, and packed a compact 288×108 indexed-alpha PNG in assets/effects-atlas.json and the standalone game. Source effects are projected billboards, not independently generated true overhead animation; limited resolution/palette is provisional.
- Existing fireball draws use the raster sequence with procedural fallback; existing shockwaves, particles, smoke, damage, warnings, shake, collision and timings retained. Supplemental impact animations use actual swept projectile/laser contact coordinates, explosive impact centers and collapsing structure centers; direct infantry damage art unchanged. Ground craters are transient visual frames, not new persistent decals. Supplemental effects cap on current FX array length (180/300/450 by graphics preset), no new random draws. Asset Lab includes playback, slow motion and replay using shared renderer.
- Both scripts parse, 484 mock render cases pass, 3 cap checks pass, all 30 prior embedded images preserved, exact atlas transfer hash 4654df39, scoped source round-trip passes. Real browser/Android/GPU performance and Pages deployment not verified; live visual approval pending. Preview: ?inspect=effects.
- Next: bullet tracers, lasers, missiles/rockets and artillery projectiles. Mortar pivot deferred.


## v0.11.35 — Projectile sprites and laser beams

- Seven isolated alpha-bearing textures cropped from the original environmental effects atlas, packed into 128×80 indexed PNG in assets/projectiles-atlas.json and embedded. Warm machine-gun and autocannon tracers, recolored cool railgun tracer, guided missile, exhaust-heavy rocket, mortar shell and blue beam glow. Native +X, nose anchored at simulation projectile position. Enemy ballistic families map to shorter warm tracers or medium rounds; enemy rocket infantry uses rocket art.
- Shared combat and Asset Lab renderer; laser retains continuous core from actual muzzle to raycast endpoint, mortar sprite rotates along existing projected trajectory with warning circle unchanged. Missile and rocket trails are baked, short and rotate with projectile rather than leaving persistent smoke; no new particles, random draws, changes to damage/range/speed/homing/collisions or source-death behavior. Existing rendering fallback retained while atlas unavailable. Preview: ?inspect=projectiles with pause, replay, rotation and scale controls.
- Both scripts parse; 540 mock sprite/beam render checks (36 angles), 7 enemy/legacy classification checks, prior 31 embedded image strings preserved, scoped source round-trip checked before preview-only layout refinement, source transfer hash b9de4fd2. Low-resolution compact crops provisional; real browser, Android performance, Pages publication and owner visual approval not verified.
- Environmental asset and projectile pass complete provisionally. Next: evaluate overall visual integration and map composition in actual play; mortar pivot correction remains deferred. Confirm next scope with owner rather than expanding features.

## v0.11.42 — Gameplay scale and visual consistency

- Approved scale-audit scope: infantry art uses 0.68 of its original linear dimensions, including the existing casualty renderer and Unit Lab muzzle/anchor display; deployed mortar equipment and offset use 0.85. Rifleman upper art width (including equipment) changes 26 → 17.68 world units. Parked vehicles use fixed art lengths by kind (sedan 25, pickup 27, van 29, cargo truck 36), independent of placement radius. City sedan previously 19.5; city/industrial pickups now share visual dimensions. Civilian wrecks preserve source aspect ratio and fit inside the intact vehicle's width and length. Player wrecks preserve actual chassis and world scale using existing mech assembly sprites; VTOL final crash/wreck scale remains 0.38. No new art, physical radii, placement, movement, weapon ranges, damage, or targeting changes. Smaller infantry and enlarged cars intentionally introduce visual/physical differences; assess in play before considering collision revisions. Temporary fallback infantry art retains old size if approved textures fail to load.
- New [Scale comparison](https://breytont.github.io/IRONFALL/?inspect=scale&v=0.11.42) Asset Lab page: 47 examples (23 unit/civilian, 9 wrecks, 12 environment, 3 objective placeholders), same world scale and shared runtime draw functions, group selector, 1/1.5/2× zoom, optional physical-radius overlay, ruler, refresh and async art redraw. Building/vegetation specimens use representative dimensions; this is not a universal real-world meter calibration. Preview context restored after enemy/wreck draws; neutral preview player state. Objective sprites, mortar pivot, gait lift and AI navigation remain deferred. No broad resizing of approved mechs, military vehicles, buildings or trees without live feedback.
- Both scripts compile; all 32 original image payloads preserved; 16 vehicle aspect/bounds checks, 30 mocked infantry render cases, 8 wreck cases, 30 group/zoom/radius preview configurations (780 shared-renderer dispatch calls) passed; all preview mock context/state cleanup passed. Static source and mocked rendering only, not real browser pixel inspection, actual Android legibility, collision feel, or Pages verification. The scale values are provisional until owner playtests.

Scale rule: judge proportional consistency using the shared-world-scale comparison, not independent zoomed sprite previews. Do not alter hitboxes or gun geometry merely to match a sprite without a separate gameplay decision; retain legibility on phone and inspect intact/destroyed pairs before approving art.

## v0.11.43 — Expanded scale audit and mech gait

- Further visual-only size refinements: infantry art scale .68 → .62 (rifleman upper art including rifle 17.68 → 16.12 wu); parked sedan 25 → 28, pickup 27 → 30, van 29 → 32, cargo truck 36 → 40 wu. Largest vehicle length fits the existing 46-unit stall depth; this is a nominal geometry check, not a map clearance or gameplay test. Civilian wrecks share the revised intact footprint bounds.
- Nominal stationary leg stance spans (excluding guns and shadow), in world units: Wraith 30.09 unchanged; Longbow 26.18 → 29.07; Vanguard 53.36 → 50.14; Kodiak 68.05 unchanged; Bastion 90.68 → 80.60; enemy mech 44.16 → 49.30; Siege Colossus 98.98 unchanged. Bastion torso/leg raster dimensions reduced proportionally and stance narrowed; hostile torso/legs enlarged and stance widened; Vanguard/Longbow stance adjusted. All chassis retain original image payloads, gameplay radii, weapon mounts, muzzle geometry, armor, speed and stats. Wrecks use the shared revised assembly.
- Alternating 0–6% visual leg enlargement around hip anchors uses existing displacement-linked gait; stationary legs return to nominal size. No gait timing, movement or sound changes. Existing enemy hip bridges follow the same anchors. Mortar pivot remains deferred pending baseplate inspection.
- Scale Lab expanded to 69 entries, including all five player wrecks, civilian variants, seven building families and additional storage, utility, industrial and barrier examples. Mech labels show nominal stance width (not alpha-tight silhouette or complete armament bounds). Physical radius overlay remains available. Structures/vegetation/props are representative examples, not exhaustive map-instance measurements.
- Validation: both inline scripts compile; all 117 long base64-like source strings unchanged (includes embedded art; not a count of images); 202 isolated leg size/pivot checks passed; all 69 preview entry paint callbacks dispatched with mock renderers. Actual browser pixels, mount appearance in gameplay, Android legibility, collision feel and Pages publication not verified. Size values are provisional. Existing fallback infantry art and VTOL ground wreck collision mismatch remain review items.

## v0.11.44 — Mechanical refinement and physical footprints

- Mortar deployment records the world baseplate position at the phase-0 → phase-1 transition. The baseplate center was inspected in the actual 42 × 31 WebP (approximately 12.5, 15.5 px). Rotate around that point rather than the operator; the first deployment pose preserves the old placement. Movement/aim of the operator no longer moves deployed art. Fleeing operators do not render a portable deployed mortar. Mortar timing, shell origin, targeting, damage, and warning behavior are unchanged. Wreck records now preserve infantry role and mortar base position for the subsequent death-sprite pass.
- Parked cars/trucks use the intact sprite's oriented rectangle for player and enemy movement contact, plus exact swept-circle projectile contact (rectangular strips and round corners). Broadphase grid indexes conservative rectangle extent; legacy radius retained for placement, HP, radial damage and other systems. Existing crush eligibility and contact-damage formulas preserved; local tangent sliding uses existing structure-contact routine with damage separately applied. Grounded VTOL wreck contact uses rotated 61 × 100 airframe geometry at final 0.38 visual scale, approximately 14.46 × 23.71 wu, instead of the generic 0.72 × 24 radius. Wreck weight and crushing eligibility unchanged. No other unit radii or chassis sizes changed.
- Seven mech assemblies share leg-pose calculation with Unit Lab anchor overlay. Original 0–6% alternating lift, mount transforms and muzzle geometry retained. Fallback assembly now draws side mounts while raster pieces load. Infantry reference uses the current rifleman renderer and same world scale. Mortar Unit Lab displays the assembly and baseplate anchor; Scale Lab uses larger cells and cyan outlines for real parked-car and VTOL wreck contact bounds, yellow for nominal radii.
- Validation: both inline scripts parse; 117 original long base64-like strings identical. Actual mortar crop and VTOL WebP dimensions inspected. Isolated source/mock tests: 576 mortar rotation/translation checks; 1,728 VTOL rotated contact boundaries; 1,000 unchanged legacy wreck contact checks; 504 leg anchor/lift checks and 468 mount/muzzle transforms across all seven mechs; 4,000 parked movement contact/resolution checks; 4,000 projectile intersection comparisons against independent distance-based reference; 2,000 broadphase queries across 180 parked vehicles with no missed hits. No live browser/gameplay or Android playtest available; nominal visual review is source/geometry-based apart from the mortar crop, and actual feel, clipping, map placement and Pages deployment remain unverified.

**Next atomic task (owner-directed): complete missing-sprite pass before AI work.** Inventory every remaining active procedural or provisional physical asset in combat, not just objectives. At minimum: dedicated death/casualty poses for rifleman, squad leader, rocket infantry, radio operator and mortar crew (with abandoned/dead mortar equipment); supply crate, parachute canopy, cargo delivery/extraction hardware, capture antenna base and rotating head, rocket delivery pod, radar and supply depot intact/damaged/destroyed states; cargo truck wreck; audit vehicle/mech crushed and destroyed variants, shared provisional debris and other active placeholders. Preserve approved sprites, world scale, role readability, objective logic and collision. Use existing runtime renderers with shared Asset Lab inspection; intentional UI indicators, telegraphs, smoke/particle effects and load-failure fallbacks need not be replaced by sprites merely because they are procedural. After artwork, address infantry navigation and combined-arms AI.


### v0.11.45 casualty art — partial missing-sprite pass

- Six independent alpha-bearing 64px-max WebP casualty textures: rifleman, squad leader, rocket infantry, radio operator, mortar crew, and disabled mortar. Role-specific artwork is selected from the preserved wreck record; older/unknown roles use rifleman. Retain legacy procedural fallback until the image is ready and preserve blood spots. Casualties draw at 31 × (unit radius / 9) × .62 world-unit length, aspect preserved, native head +X; existing unit art and gameplay radii are unchanged.
- Deployed mortar equipment appears at the recorded world baseplate; the new wreck image has a provisional measured pivot (26% width, 63% height) and +.73 rad heading correction. No equipment is spawned for undeployed crews. Existing mortar timing, attacks and collision are unchanged.
- Five role-specific casualties are included in Scale Lab using the combat wreck renderer; Unit Lab wreck mode uses the same casualty helper. Runtime archive: assets/infantry-casualties.json (six WebPs, 13,980 bytes total; FNV-1a verified against the extracted source). Source PNGs preserved in the originating conversation.
- Validation: both inline scripts compile; all 112 original long base64-like payloads preserved exactly and in sequence; all six WebP byte counts/checksums matched; 144 mock draw dispatch cases across roles/headings/radii/deployment and one loading fallback check passed. No real browser, Android, or Pages verification; combat-scale readability and disabled mortar pivot are provisional.
- Scope is partial: objective generation twice returned unrelated side-scrolling artwork and both results were rejected. No objective graphics, cargo truck wreck, vehicle/mech wreck variants, or remaining provisional props were changed. Finish these before AI work.


### v0.11.46 objective delivery hardware

- Five new transparent overhead WebP textures: fixed antenna pedestal (80×80), rotating antenna head (80×27), strapped supply crate (64×44), parachute canopy (95×96), four-thruster delivery pod (79×80). Runtime archive assets/objective-hardware.json, 16,084 decoded bytes; full-resolution extracted PNGs retained in the originating conversation. The antenna base/head are independently rendered using existing deployment scaling and head rotation t × .8; base/head pivot fractions (.5,.49)/(.5,.46) are provisional visual measurements. Crate 28 wu wide; base 36 wu; head 34 wu; open canopy 50 wu wide; pod maximum 38 wu. Preserve aspect ratios, so canopy is circular instead of the old flattened ellipse. Pod maintains animated warm thruster flicker; shadow, suspension lines, objective rings, capture progress, carried-cargo marker and loading fallbacks remain.
- No change to objective selection, landing, blocked-site rerouting, capture time, rewards, delivery logic, collision, damage, or unit/structure art. Scale Lab Objectives has six samples, including two antenna headings and actual supply incoming-phase renderer; all shared combat functions.
- Both inline scripts compile; all 118 previous long base64-like strings preserved byte-for-byte in sequence; five WebP byte counts and FNV-1a checksums verified. 441 mock renderer tests passed across asset readiness, partial antenna loading, deployment sizes, phases, headings and arrival times. Extracted alpha-bearing art was visually reviewed at a static 3× world-scale contact sheet, not a live browser. Actual browser/Android, in-game readability and Pages publishing remain unverified.
- Remaining objective assets: physical delivery/extraction hardware, enemy radar and supply depot intact/damaged/destroyed states. Two attempted structure generations produced labeled angled concept boards and were rejected; no content from either was used. Cargo truck and additional vehicle/mech wrecks and the remaining provisional-art audit are still pending.


### v0.11.47 radar artwork and coverage audit

- Three matched 54×64 transparent WebP radar installation states (intact, damaged, destroyed), 6,690 decoded bytes; archived in assets/radar-installation.json, full-resolution PNGs in originating conversation. All use identical source crop, width 1.56×radius (37.44 wu at r=24), aspect-preserved height and shared (.5,.56) pivot. Existing HP<90 damaged threshold and dead/zero-HP destroyed dispatch; crushed uses darkened destroyed art, not a separate flattened sprite. Preserve objective placement, hitpoints, collision, jamming/rewards and load-failure legacy renderer. The new raster dish is static (old procedural dish graphic rotated); capture antenna remains independently animated.
- Corrected four mislabeled Scale Lab wreck samples (sedan, pickup, van, cargo) to pass dead=true and display in Wrecks. Added four radar state samples via the actual drawProp path.
- Source audit: six environments × ten seeded maps, 13,211 generated props across 31 type/detail/kind categories; all observed categories have existing raster renderers. Seven building families, approved living infantry/mechs/vehicles, bomber, turret with dedicated wreck, vegetation, objective hardware, storage/industrial/barrier/utility/parked props, impacts and projectile art are implemented. This is coverage, not full art approval. No duplicate art required. Remaining actual gaps: depot states, delivery/extraction equipment, dedicated cargo truck wreck, military vehicle wrecks (light/APC/tank/VTOL currently darkened hull/airframe), seven mech wrecks using original assemblies, generic shared crushed wreck art; minor shared debris for storage, industrial, utilities and barrier states. Inspect whether unique minor prop debris materially improves readability before making more. Procedural UI rings, telegraphs, lines, scrap markers, terrain paths and particle FX are intentional, not missing physical sprites by default.
- Validation: both inline scripts parse, all 123 pre-existing long base64-like payloads retained in order, 3 WebP counts and FNV-1a hashes verified, 672 radar readiness/HP/heading/geometry mock cases, 2 unrelated-type bypass checks and 4 corrected preview flags (678 checks total). Static alpha and contact sheet inspected. Live browser, Android and Pages publication unverified. Two depot generation attempts returned unrelated labeled boards; discarded. No depot sprites integrated.

### v0.11.48 — Destruction continuity

Damage states must retain the living model's source crop, heading, pivot and world-unit dimensions unless a deliberately modeled crushed state is authorized. Never pick an unrelated donor wreck based on map position. The depot uses matched source-derived roof breaches; its extraction pad is provisional textured artwork. Parked wrecks are source-derived, alpha-preserving, and cached by model; dedicated physical collapse artwork remains provisional/pending visual review. For military wrecks match each accepted intact design and existing draw geometry, including grounded VTOL scale. Preserve living sprites and collision.

### v0.11.49 — Light recon wrecks

Source-derived hull and turret breach artwork preserves the approved 72×42 and 52×34 crops, native +X heading and turret pivot. The crushed state retains the hull footprint with buckled plates and no separate upright turret. These are provisional art pending live visual review. Use existing components as the reference for APC and tank wrecks; preserve their geometry and turret heading.

## v0.11.50 — APC wrecks

- Three transparent, source-derived WebP textures in assets/apc-wrecks.json (4,802 decoded bytes, FNV-1a verified): breached 84×44 hull, broken 60×38 turret, and collapsed 84×44 hull. Original hull alpha and dimensions are preserved; the broken turret has a shortened barrel. The destroyed APC retains its recorded turret angle and the intact 0.32 horizontal turret pivot. Hull width 2.14r; turret width r/.68; height follows original aspect ratios. The crushed variant replaces the whole assembly without changing contact, crush eligibility, salvage or combat mechanics.
- Combat and Unit Lab share drawAPCWreck50. Unit Lab exposes Destroyed and Crushed and component inspection; Scale Lab includes the APC with rotated turret and crushed hull. Existing loading fallback is retained.
- Both inline scripts compile; all 139 pre-existing long base64-like strings retained in sequence; all 3 archived WebP byte counts and checksums matched the locally decoded/edited source outputs; 183 isolated mock draw, geometry, readiness and unrelated-unit cases passed. Static source-derived art inspected, provisional pending owner visual approval. No actual browser, Android or Pages validation.

**Next atomic task:** tank destroyed hull/turret and crushed variant, then VTOL final ground-scale wreck/crushed art, then chassis-matched mech wrecks. Preserve approved living artwork and existing mechanics. AI remains deferred.

## v0.11.51 — Tank wrecks

- Three transparent source-derived WebP textures in assets/tank-wrecks.json (3,016 decoded bytes, FNV-1a verified): breached 88×68 hull, broken-barrel 68×43 turret and buckled 88×68 crushed hull. Original hull alpha, dimensions, 0.488 horizontal hull origin and 0.345 turret pivot are retained. Hull width 2r; turret width r/.655; aspect ratios unchanged. Destroyed turret uses recorded relative heading. Crushed state replaces both components. No living art, collision, crushing eligibility, salvage or combat mechanics changed.
- Combat and Unit Lab share drawTankWreck51; Unit Lab exposes Destroyed and Crushed and component inspection; Scale Lab includes turned turret and crushed footprint. Existing loading fallback retained.
- Both inline scripts compile, all 142 prior long base64-like strings retained in sequence, all three archived byte counts and FNV-1a hashes matched local outputs; 118 isolated mock dispatch/geometry/readiness cases passed. Original and source-derived art inspected statically; physical damage styling is provisional. Browser, Android, owner approval and Pages publication unverified.

**Next atomic task:** VTOL final ground-scale destroyed and crushed textures, then chassis-matched mech wrecks. Preserve existing mechanics and approved live artwork; AI deferred.


## v0.11.52 — VTOL ground wrecks

- Two lazily cached 61×100 transparent source-derived canvas textures use the approved airframe and original duct centers, shortened stationary rotor silhouettes, localized scorch/breach and crushed creases. The existing .38 ground-scale factor is applied exactly once using the original airframe pivot/aspect ratio and stored heading. No flight, crash, contact, salvage, crushing eligibility or combat mechanics changed. This is provisional pixel-derived artwork, not independently generated or a new archived WebP. Cache is bounded to two canvases; the original renderer remains the failure/loading fallback.
- Combat, Unit Lab (Destroyed/Crushed ground modes and component inspection) and Scale Lab share drawVTOLWreck52. Unit Lab ground contact overlay matches existing vtolWreckBounds.
- 2 inline scripts compile; 145 prior long base64-like strings preserved in order; 297 isolated mock/pixel/geometry assertions passed. Actual rendered visual inspection, browser, Android, owner approval and Pages publication are unverified.

**Next atomic task:** chassis-matched destroyed and crushed mech variants, preserving individual silhouettes and geometry; then review provisional wreck art at combat scale before infantry navigation/combined-arms AI.

## v0.11.60 — Final artwork cleanup (provisional)

- Owner explicitly deferred equipped weapon wreckage. Five cached 32×32 salvage icons retain exact existing drop values, tier colors, nominal radii, label thresholds and pickup mechanics.
- Twenty bounded, lazily cached source-derived damage textures: crushed fixed emplacement, radar and depot; sandbags/HESCO; crates/pallets; three industrial equipment types; five non-pole utility types; five vegetation variants (including snow preview). Original transparent crops and pivots retained; the fixed gun contracts to 90% of its destroyed footprint. Vegetation retains approved debris and adds a family-matched damaged canopy fragment. Original renderer remains the readiness/failure fallback. No new independently generated PNG/WebP source files; procedural pixel damage and hand-composed cached salvage art remain provisional.
- Scale Lab now defaults to 1× CSS-pixel gameplay scale, supports 0.5×, 0.75×, 1.18× and inspection zooms, horizontal scrolling without CSS rescaling, and 12 entries per page. Added fixed gun and tank wrecks, all vegetation families, environmental prop wrecks, seven structure families in heavy damage/collapsed/flattened states and five salvage tiers. Unit Lab exposes crushed gun, casualty modes, and Kodiak/Bastion destruction selectors. Corrected Colossus crushed label: weight 3 plus dash can meet threshold 4; player wreck crush remains preview-only. No changes to crush rules.
- Two inline scripts compile; all 144 prior long embedded payloads preserved in order; 51 isolated mock assertions passed (dimensions, transparency, dispatch, caching, tier sizes and labels). No live browser rendering, visual owner approval, Android benchmark or verified Pages publication. Minor procedural FX and terrain details are intentional and not part of a blanket art replacement.


## v0.11.114 — provisional rocket VTOL

Generated independent orthographic airframe with empty ducts, nose +X, shared approved counter-rotating rotor; 72×72 alpha WebP in `assets/rocket-vtol-114.json` and embedded runtime. Original 1264×1244 transparent PNG retained in originating conversation; not committed. Runtime square 2.85r, rotor centers ±.30 size and pod tips +.37/±.18 size. Same renderer for flight and provisional darkened wreck; dedicated destroyed/crushed art and live rendered approval outstanding. Existing autocannon art untouched.

## Colossus damage components (v0.11.145)

[Source atlas](art/colossus-damage-145.png) and [renderer comparison](art/colossus-preview-145.png). All four components have transparent margins and face +X. The original 1254 × 1254 PNG stays out of the runtime. Embedded WebPs use the following source rectangles and local draw boxes, expressed as x, y, width, height.

| Key | Source rectangle | WebP | Local draw box |
| --- | --- | --- | --- |
| boss145_gun | 14,190,810,254 | 320 × 100 | −9,−7.65,49,15.31 |
| boss145_stub | 851,153,378,322 | 144 × 123 | −9,−8.54,20,17.08 |
| boss145_plate | 111,647,404,580 | 112 × 161 | centered at −0.59r,0 at 20 × 28.75 |
| boss145_core | 738,647,404,580 | 112 × 161 | same as plate |

Both guns inherit the production mount at ±0.92r, scale 1.55, with the live muzzle at +40 local units. The rear plate rotates with the torso. Run PREVIEW=docs/art/colossus-preview-145.png python tests/colossus-art.py with Playwright Chromium to regenerate the comparison.


## Scorpion • v0.11.159 • provisional

Live top-down assembly shares the heavy tank hull and independently aiming turret at a 47-unit radius. The nose points right at angle zero. Added paired sand-colored cheek plates, lateral three-tube racks and rear drive with boost exhaust. Each module shows its own condition, including burnt sockets after destruction. Tactical pause reuses the same renderer at a fixed heading. Existing tank primitives are shared with the standard renderer. No new raster assets or final visual approval claimed.


## R13a • Hangar-only portrait exception, v0.11.181

Owner selected B2 framing and typography. The five transparent, weaponless three-quarter chassis illustrations under assets/hangar are for deployment only. They interpret the approved overhead shapes, colors, vents, canopy and markings. A separate live overhead assembly shows the actual first mount. Never substitute portraits for gameplay components. Preserve W-01, V-03 and B-05 panel codes, Kodiak's striped ram and Longbow's optical nose. Portrait review pending.
