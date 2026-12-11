# IRONFALL — Technical Design Document

**Baseline:** v0.10.7, commit [68cd4a28](https://github.com/breytont/IRONFALL/commit/68cd4a28f33b178bf69ba0fc96db4de9f5904c8d), 2026-12-02.  
See [GDD](GDD.md) for intended gameplay and [HANDOFF](HANDOFF.md) for current task. This describes existing architecture, not an aspirational rewrite.

## Independent vehicle hull and turret (v0.11.98)

Tank hulls retain their heading while stopped or queued; reverse movement retains frontal armor, and moving hulls turn toward resolved displacement at 1.8 rad/s. Recon/APC hull turns are bounded at 3.8/2.8 rad/s. Existing independent turret traverse is retained; APC now waits for the same 0.22 rad alignment threshold used by ordinary enemies. Tank, recon, APC and emplacement shots originate at the rendered barrel heading rather than the randomized spread direction; emplacement uses its actual 1.29797-radius head geometry. Asset Lab and legacy fallback barrel lengths use the same geometry. Fixed emplacement base, existing mech arm arcs/mounts and VTOL hover-fire policy are retained; the latter has no separately approved gun hardpoint. No weapon damage, fire-rate constants, collision radii, or embedded art changes. Source-isolated turret regression 7,131 assertions (mock canvas transforms, armor facing, 30/60/120 steps/s, APC shot/flash and emplacement); vehicle tactics 32, vehicle spacing 2,048,374, combined arms 23 pass. Both inline scripts compile and embedded image URI strings are identical. Mock runtime fresh Wraith seed 42 cleared five waves and died on wave six, not a balance comparison or real playtest. Real browser/Android visuals and performance, fallback sprite appearance and Pages publication unverified.

`vehHull` uses resolved displacement, not turret aim, for tracked and wheeled vehicles. `vehicleMuzzle98` is shared by the ordinary combat loop, specialist APC firing and Asset Lab. Test: `node tests/vehicle-turrets.cjs`. The older stationary frontal-tracking rule is superseded.

## Armored traffic (v0.11.97)

Armored traffic uses full summed combat radii plus a provisional 3-world-unit gap for tanks, APCs, recon, enemy mechs and bosses; fixed turrets block but do not move. Swept contact checks reject new overlaps, reduced forward steps queue behind traffic, bounded lateral alternatives check terrain, and existing overlaps recover through local moves. Infantry and VTOL are not hard traffic blockers; normal prop damage, unit stats and tactical orders remain. The existing ordered dynamic index uses a larger query only for armored traffic. Entering vehicles can still transiently overlap at ingress; recovery begins after entry. Fully blocked or opposing single-lane traffic is not guaranteed to resolve; live formation/footprint and frame-time validation remain open.

`vehSpaceMove97` runs after legacy prop handling in ordinary movement and `groundMove`, and during APC unloading in the combat loop. `nearbyMovementEnemies(unit,extra)` preserves the old query for infantry and uses full-radius padded candidates for traffic. Recovery steps are bounded by simulation dt; fallback alternatives use the existing exact prop geometry. No weapon, armor, movement radius or sprite change. Source-isolated 2,048,374 assertions at 30/60/120 simulation steps/s, including 96-unit density, converging packets, stationary firing line, wall/edge recovery, and a same-direction chokepoint; dense traffic candidate visits about 12.5% of exhaustive visits (not device FPS). Retreat 15,661, infantry navigation 16,650, vehicle tactics 32, combined arms 23 assertions pass; repaired stale audio mock and external-script counting fixtures. Mock runtime fresh Wraith seed 42 cleared four waves and died on wave five; not a balance comparison or real playtest. Both inline scripts compile; 138 embedded payloads unchanged. No real browser, Android performance or Pages publication verified.

## Physical morale retreat (v0.11.96)

Permanent morale routs follow collision-checked boundary/road paths with bounded lattice fallback and finer retries. Units remain living and targetable until their full collision radius clears the map. Successful escapes count separately in results and operation reports; no kill, wreck or salvage is generated. Tactical withdrawals retain existing behavior. Pending strikes/projectiles still gate wave clearance. Coastal routs avoid the seaward edge. Fully sealed terrain remains a limitation: units retry and remain targetable rather than vanish; regression confirms player destruction can reopen paths. No combat balance changes. Source-isolated 15661 assertions, two inline scripts compile, 138 long embedded payloads unchanged. Real browser, Android performance and Pages publication unverified.

## Wave cleanup tracking (v0.11.95)

After all scheduled spawns and ingress finish, the hostile cleanup cue requires five continuous simulation seconds with no living enemy visible and either only turrets/mortar teams remaining or at most three living enemies of any type. Any visible contact, new arrival, pending spawn, or no survivors resets the delay. The nearest remaining enemy receives one edge arrow with HOSTILE(S) LEFT and distance; the cue is not a combat radar. No changes to targeting, spawning or wave-clear rules. Source-isolated 1,400 assertions passed, including 12 enemy roles, spawn/ingress and visibility gates, support groups, 648 arrow geometries and mock labels; script bodies compiled and all 138 long embedded payloads preserved. Browser/Android playtest and Pages publication unverified. Historical v0.11.94 and v0.11.92 behavior is superseded.

## Unlimited weapons and surface-aware footsteps (v0.11.93)

Weapon component ranks and weapon level are unlimited; weapon-specific eligibility, full rarity budgets, one included installation per refit, paid price escalation, three mounts, shared rerolls and one objective specialization per mount remain. Accuracy, penetration, critical/disruption chance and link targeting use diminishing returns beyond earlier balance thresholds; crossfire damage continues increasing, disruption immunity remains. Mech footfalls sample actual road corridors, parking, parks and map ground/coast at contact, selecting soil, sand, gravel, paved, concrete or water sounds at three chassis weights. Existing gait, spatial enemy mix, audio settings and voice cap retained; Sound Lab exposes the variants. No embedded art changes.

`fieldSoft93` preserves early increments and asymptotically approaches physical/probability limits; `fieldBound93` applies this to spread, penetration, critical and stagger. `footSurface93` queries the same road geometry used by rendering. Audio profiles add material-dependent impact/noise decay while retaining the mass-specific bank and procedural cache. Two inline scripts compile; embedded payloads unchanged. Source-isolated suites passed: engineering 755, offers 276,060, refit 2,052, campaign balance 22,255 (480 scenarios), weapon foundations 5,502 plus 54 advanced combat assertions; terrain 11 classifications and 54 PCM variants. Full runtime campaign, real listening, desktop/Android and Pages publication not verified.

## Delayed hostile tracking and uncapped chassis (v0.11.92)

After all queued arrivals and active ingress finish, five continuous simulation seconds with no living hostile overlapping the viewport reveal one coral edge arrow to the nearest surviving off-screen hostile, with remaining hostile count and distance. All enemy types are eligible. Cue resets on visible contact, new wave, pending arrival or no living enemy; hidden during deployment, pause and refit. No targeting, spawn or wave-clear rules changed. Chassis hull, armor, engine, power and salvage pickup ranks now have no ceiling: offers always draw three distinct role-weighted attributes from the full pool with full rarity units; rank/per-refit price escalation, token validity, rerolls and weapon caps remain. Installed view uses cumulative units rather than capped meters. `hostileSearch92` runs after live enemies are filtered using the current player-derived camera bounds; `hostileArrow92` intersects the center-to-target ray with a HUD-inset rectangle. `drawHostileTrack92` draws only one cue after the world/objective render. `chassisRank` no longer clamps, `chassisEligible` checks attribute identity only and `chassisRollOffers` no longer truncates grades. Both inline scripts compile; 138 embedded payloads unchanged. Isolated chassis regression: 3,280 assertions, 800 additional purchases across five chassis, every attribute exceeds old cap; cumulative stats and costs checked. Hostile regression: 12 roles, delay/reset, nearest-target selection, 648 arrow geometries and mock canvas. Actual desktop/Android layout, objective marker overlap, late-game balance and Pages publication unverified.

## Class ability suspension (v0.11.91)

Active chassis class abilities suspended on all five chassis; Q and its HUD control removed, hangar and settings no longer advertise active modes. No temporary movement, armor, weapon or bunker-crush bonuses. Normal dash, base chassis roles/stats, auxiliary systems, weapon/chassis components and other research remain unchanged. Power management ranks retained but new purchases disabled; existing all-research refund still works. No save migration or new passive bonuses. Original ability configuration/audio assets retained for reassessment; compatibility activation is inert. `activateClass` returns false, `updateSystems` clears legacy timers, active modifiers are removed from damage, movement, weapon stats and bunker crushing, and `buyResearch` blocks the suspended rank. Both inline scripts parse, 138 embedded payloads identical, isolated `tests/class-suspension.cjs` logic passed for all five chassis (activation, movement, damage, weapon stats, crushing, dash, repair auxiliary and research). Campaign pilot no longer invokes class ability; full campaign/browser/Android balance and Pages publication unverified.

## Contextual combat HUD (v0.11.90)

Compact mission strip retains wave/sector, hostile count, incoming warnings and salvage; active objective gets its own conditional line. Pause remains top-right; aim, sound, class and auxiliary controls move to bottom-right. Mobile dash shows cooldown on the existing left button; weapon levels and exact hull are available in pause. Hull bar is drawn in world space with constant 52 CSS-pixel width: 2 seconds fully visible after damage, 1.2-second fade, persistent at or below 25% HP; flips below the mech near the top edge. No combat, upgrades or ability mechanics changed. The `drawHullHud90` call runs in the existing shaken camera transform after FX; `hullHudAlpha90` uses simulation time, `hullHudPose90` keeps a constant pixel size and bounds. The existing 10 Hz DOM HUD update remains; no new per-frame DOM writes. `node tests/contextual-hud.cjs` isolates source and mocks canvas. Browser layout remains to be tested.

## Chassis field engineering (v0.11.89)

Chassis Field Engineering: three distinct chassis-weighted offers, shared weapon rarity grades (1/1.5/2/2.5 units), 10 units per attribute; Standard hull +8% chassis base HP (rounded cumulative delta, equal heal), armor +5, engine +4% base speed, reactor +5% base damage, pickup +20. All paid; separate escalating chassis purchase count, existing weapon inclusion unchanged, two paid rerolls shared with weapons. Offers stable through refit navigation, refreshed on install/reroll/new wave; rank caps and tokens enforced. No overall installation limit. Component history in operation report. Numerical tuning provisional. Runtime `chassisOffers`, `installChassisComponent`, `rerollChassisOffers` share FIELD_GRADES and fieldPrice with weapons; p.up contains fractional units, p.chassisHistory records installations, no permanent save changes. `node tests/chassis-components.cjs` isolates actual source. Campaign policies use real component offer tokens. Browser/mobile validation remains open.

## 1. Runtime and distribution

Current playable game is a self-contained browser application centered on root index.html: HTML/CSS, vanilla JavaScript, Canvas 2D and Web Audio. Sprite data is embedded as base64 WebP (plus concept art and procedural fallback graphics). No build framework, server simulation or package install is required for this file. GitHub Pages hosts https://breytont.github.io/IRONFALL/. Desktop and mobile browsers are supported; Android is a priority test platform.

Serve the checkout locally with a simple static HTTP server (for example, python -m http.server 8000), then open http://localhost:8000. Test real browser behavior; direct file:// may differ in storage/security. Do not use network dependencies or replace the single-file deployment without an explicit migration decision.

## 2. Code navigation

The single file evolved through sequential extensions and overrides. A function declaration near the beginning may be wrapped or reassigned later; inspect all definitions before editing. Avoid dumping enormous base64 asset lines into the model context: locate source sections by symbol and inspect targeted ranges; preserve embedded strings byte-for-byte when unrelated to the task.

| Area | Key symbols / anchors |
| --- | --- |
| Configuration | MECHS, WEAPONS, ENEMIES, UPGRADES, RESEARCH, ABILITIES, AUX, MAPS, ROUTES |
| Lifecycle | setState, menu, startRun, beginWave, shop, routeMenu, finish, pause |
| Encounter planning | wavePlan, randomizeSpecials, ungroupedWavePlan, buildFormationPackets, legacySpawnDelay, spawnFormationGroup, spawn, spawnGroup, updateSquads, specialAI, groundMove |
| Simulation | loop, update, updateDeath, movePlayer, updateSystems, updateObjective |
| Combat | playerMountAt, mountPose, mountPosition, enemyMechMounts, muzzlePoint, weaponSpriteLength, updatePlayerWeapons, getWeapon, fire, updateBullets, lineHit, hitEnemy, playerDamage, armorFacing, explode |
| Environment | makeWorld, moduleBuilding, hitProp, drawRuin, addWreck, wreckThreshold, ruinThreshold |
| Rendering | draw, drawStaticTerrain, drawCachedTerrain, drawEnemy, drawProp, drawWreck, mechRender, drawMount |
| Artwork | V10, RASTER10 closure, sources, images, ready, chassis dimensions, raster fallbacks |
| Gait/audio | V10.advance, enemyGaits, contact, sound09, tickMusic, enemyAudio |
| Inspection | Second script block, Asset Lab inspect/tick/parts, current cfg controls |
| Performance | perfPresets, perfMode, SIM_STEP, buildCollisionGrid, queryCollisionGrid, visibleRect, enemyVisible, effectVisible, refreshPerfDiagnostic |

## 3. State, coordinates and rendering invariants

- World bounds W=2400, H=1800; screen viewport and camera are derived from CSS pixel dimensions and world scale. Rendering resolution multiplier is separate from scale. Changing graphics quality must not change world geometry, collision size or targeting distances.
- Canvas axes +X right, +Y down; native angle zero is +X. Body orientation follows movement; aim/weapon angles can differ. Confirm the canonical orientation of each asset using actual rendering rather than guessing from generated art.
- Runtime state includes menu, play, pause, dying, shop, route, end, assetlab. Input and simulation behavior differ by state; pause/background handling must remain intact.
- Mutable arrays include enemies, bullets, props, terrain, drops, fx, dying, wrecks, squads, strikes and spawnQueue. Entity references are used by collisions, squads and objectives; do not casually clone/replace entities while references are active.
- Player collision radii: light 17, medium 23, heavy 31 world units; current standard enemy mech radius 29, boss 47. Artwork changes should preserve these gameplay radii unless separately approved.
- Current player composition: shadow, independently moving legs, first two arm weapons via beforeBody callback, torso, then optional third weapon above. mountPose/playerMountAt and enemyMechMounts define position, heading, scale and allowed angle. weaponSpriteLength defines visual barrel extent and muzzlePoint computes the tip from that same geometry (recoil parameter optional). drawMount, fire, mechRender, enemy shots and Asset Lab share these calculations. Player flash/shot origin uses the pre-recoil muzzle; the graphic then recoils backward.
- v0.11.0: p.body controls leg heading, p.torso is independent upper-body heading (initialized from body). TORSO_RATE = 240°/s; ARM_ARC = 75° half-angle. The upper-body raster uses opts.torso. First two mounts obey withinArc/limitAim using shortest angular distance; slot three uses a π half-angle (360°). updatePlayerWeapons builds a visible in-range candidate list, turns torso toward nearest target, picks the nearest legal target for each weapon, and holds fire/cooldown at ready when no eligible aim exists. Mouse aim uses a current camera transform; firing is suppressed outside arm arc. Enemy mechs use e.a as torso heading and the shared enemyMechMounts; the boss retains three rounds, alternating which of its two guns fires the extra round. No new damage/rate/HP values.

## 4. Simulation and mechanics

v0.10.7 uses requestAnimationFrame with a fixed 1/60-second simulation step. Accumulate wall-clock delta, cap accumulated time at 0.20 s and allow at most 12 catch-up steps per callback. Render separately at the selected frame target; inactive screens render less frequently. At sustained extreme overload, bounded catch-up necessarily drops time, so the fix is not a guarantee against all slowdowns. Preserve pause/resume and state transition boundaries.

### Combined-arms arrival scheduler (v0.11.1)

- The last wavePlan override wraps ungroupedWavePlan, preserving every original descriptor, including squad sizes, special roles and APC passenger counts. buildFormationPackets is a pure planner (optional injected RNG); it creates a flat queue with formation id/label/index/count/back/side metadata and delayAfter. Existing HUD and completion logic still consume the flat queue.
- Packet construction reserves eligible mixed groups first, then randomly groups remaining contacts and shuffles packet order. The original first radio contact (if any) and separate boss entries at the end are retained. Special mechanized waves keep their convoy descriptors; air-superiority waves cluster VTOLs into wings of up to four.
- legacySpawnDelay gives the old per-descriptor delay. For each packet, a short stagger (up to 0.65 s) separates detachments; the final descriptor carries the remaining delay budget. The sum is conserved, not the exact time of each individual spawn or the end of the fight.
- spawnFormationGroup captures the actual first unit's spawn position and heading, then offsets remaining groups around it. Ground squads and APCs use spawnGroup; other descriptors use spawn with the same position fallback checks. Reset activeFormation and lastFormationLabel at wave start. If a new detachment would appear within 380 units of the player, use default placement. Existing obstacle/edge fallbacks can separate a group. No persistent vehicle/escort AI, unit stats or aiming rules changed.
- Diagnostics adds the last contact label. Do not mistake it for a guarantee all units remain together. Larger arrival peaks can affect difficulty and real frame rate; measure before further balancing.
- Validation at introduction: 6,480 randomized plans retained original descriptors and delay budget; mock-runtime spawn test across 12 waves verified counts and positions on empty terrain (1,177 units, 259 grouped detachment anchors). Mock combat at 30/15 FPS preserved 30 s simulation, firing arcs and pause. Device benchmark not performed.

### Independent air support (v0.11.3)

- radioAI no longer checks for a globally pending airstrike before beginning a call. Each operator has its own call state, 1.8 s call and radioCooldown (7.5 s base, reduced 0.25 s per wave after wave 4 to a 5.5 s floor, multiplied by 0.85–1.15). Existing strike array, 3.6 s warning, blast radius/damage, radar objective suppression and jammer interruption unchanged. Simultaneous impacts still obey existing player invulnerability.
- addRadioContacts wraps the original plan before formation grouping; preserves original descriptors, adds operators to reach 2/3/4/5 minimum on waves 4–5/6–8/9–11/12 including special waves. Radio contacts add to the spawn budget. Both scripts parse; synthetic 1,800 formation cases and pending-strike regression passed. A stationary four-radio 60 s simulation at wave 12 yielded 16 old and 32 new impacts, four concurrent strikes and zero under radar jam. Not a full-run balance or mobile performance test.

Projectile hit testing uses swept segments rather than only testing the final position. lineHit performs cheap axis rejection before segment-circle intersection. updateBullets uses a 128-world-unit collision grid for static props; the grid is rebuilt when the array identity/count changes. It indexes object extents and deduplicates query results while preserving original order. A dynamic enemy grid is used when at least eight bullets exist and a player projectile is present. Dead objects remain excluded at collision time. If introducing moving props, mid-pass movement or same-length array replacement, reconsider invalidation/index correctness.

Enemy movement still scans props and other enemies but rejects non-nearby candidates using cheap axis tests before distance calculations. Full dynamic movement spatial partitioning is not implemented. Do not change separation order or collision behavior without testing.

Damage, armor/penetration, unit weight, objectives, death and salvage are gameplay systems. Visual culling or particle reductions must never skip actual simulation, remove resources, change hit chance or delete gameplay-relevant wrecks. Keep damage/spawn constants stable during art-only changes.

## v0.11.61 — AI phase 1: infantry navigation (provisional)

- Shared infantry navigation intercepts ordinary squad movement and specialist groundMove, including retreat/death-sequence movement. Existing role movement intent, attack timing, stats, formation composition and non-infantry movement are retained. Uses a local 24-unit eight-neighbor A* grid (11 cells from origin), exact swept-circle/rounded oriented rectangle tests for structures and parked cars, original .8 radius for other solid props, and existing prop collision grid. Dead props/bushes are nonblocking; valid cached detours can be abandoned when a direct route opens. Ordered enemy separation retains each original path's radius/strength but rejects pushes into obstacles.
- Three searches maximum per simulation step, 180 expanded nodes per search, staggered ~0.2–0.3s checks, 0.45s+ retry and 5s path lifetime. Local horizon and grid granularity can still fail on very large or narrow routes; this is not global navigation or a measured mobile speedup. Formation goals inside obstacles and units deliberately holding fire behind cover still need tactical work.
- Both inline scripts compile; all 144 long embedded payloads unchanged. 16,650 isolated geometry/movement assertions passed, including clear movement, rotated and connected structures, U-shaped enclosure, parked vehicles, bushes, map edges, destruction, separation and a 24/24 soldier congestion case. Regression harness: `node tests/infantry-navigation.cjs` (same extracted source/test logic executed in isolated JS; not a full browser run). No Android or browser gameplay test. Pages publication unverified. Artwork visual validation remains open.

## 5. Mobile performance contract

| Preset | Canvas DPR cap | Render target | Burst particles | Terrain cache scale |
| --- | ---: | ---: | ---: | ---: |
| Performance | 1 | 30 FPS | 40% | 0.75 |
| Balanced | 1.5 | 60 FPS | 70% | 1 |
| High | 2 | 60 FPS | 100% | 1 |

Mobile/coarse-pointer default is Performance; desktop default High. Device DPR may be below the cap. Graphics setting is available in hangar/pause. Performance mode simplifies night lighting but retains sprite artwork. Static terrain is cached by terrain identity, sector/route and scale. Since v0.11.69 the live ground and roads use non-periodic, world-space procedural pixels with bounded low contrast; two half-resolution reusable source canvases supply ground color and a neutral road grain overlay. District tints use feathered gradients, not lot-sized rectangles. The Road Lab uses the same surface renderer. No raster readiness invalidation is required for the live terrain. Draw only visible enemies, bullets, salvage and effects, with sufficient padding for telegraphs and beams. Keep warning markers visible even if a source is offscreen. Wrecks and destructible props already have viewport checks. HUD throttles within simulation to about 10 Hz; outside simulation it updates when called.

Diagnostics overlay reports rendered FPS, smoothed CPU update/draw durations and counts of enemies, bullets, effects and wrecks. CPU draw submission time is not GPU frame time. Test a dense wave and monitor sustained frame pacing and device heat before claiming a speedup. Don't lower resolution/quality further by default without evidence.

## 6. Persistence and input

localStorage keys: ironfall.v1 (meta cores, best wave, research perks); ironfall.graphics; ironfall.diagnostics; ironfall.mute; ironfall.audio.v10 (effects/music sliders). Maintain backward-compatible research and settings keys. Active run is not a durable cross-session save. Do not erase storage as a shortcut to fix a bug. Browser audio must be unlocked via user gesture. Touch events drive virtual joystick and dash; desktop keyboard/mouse use the same simulation. In v0.11.2 the dash button is anchored 20 CSS px from the left and 100 CSS px above the bottom, intended to clear the lower-left weapon HUD; actual mobile layout verification remains pending.

## 7. Asset pipeline

The current RASTER10 source dictionary includes approved player keys scout/assault/heavy/marksman/breacher with _body, _legL and _legR suffixes; hostile and boss torso keys now contain the provisionally accepted runtime art. Their left/right legs are generated once at load by reversing and recoloring approved Longbow/Bastion silhouettes; old embedded leg keys remain fallback images. Weapon keys match WEAPONS IDs. Keep alpha, orientation, pivots and aspect ratio consistent. Inspect actual embedded artwork (or extract it into preview files) before replacing; old fallbacks are not an approval reference. For final assets, retain original source and optimized runtime representation in the repo when feasible. Avoid doubling the runtime payload with unnecessarily huge textures or storing encoded images repeatedly in docs.

The current Asset Lab previews all five player chassis, standard enemy and Siege Colossus using shared rendering paths. Hostile/boss visuals and projectile launch positions now share mount geometry. It has walk/idle/turn/fire modes, zoom, pace, independent leg/torso/requested-aim angles, selectable player slot count, ground/lighting, hit radius, actual mount/muzzle anchors and firing-arc overlays. Direct link: https://breytont.github.io/IRONFALL/?inspect=mounts&v=0.11.0. Asset Lab aim angle is directly set rather than simulating the combat torso tracking rate. Extend that actual preview for hostile/boss artwork rather than implementing a competing mock renderer. See ART_GUIDE for detailed workflow.

## Connected structures (v0.11.17)

- `initStructures` groups existing generated sections by group ID, maintaining a shared coordinate map, member references and aggregate HP. Section positions and HP budgets remain generated by `moduleBuilding`; no section cloning during combat. Structure references are cyclic and runtime-only; do not serialize props as JSON without a deliberate conversion.
- `structureMask(o,live)` returns bit flags N=1/E=2/S=4/W=8 for absent neighbors or, with live=true, collapsed neighbors. `structureStage` yields 0 intact, 1 at <=75%, 2 at <=40%, 3 dead, 4 crushed. `hitProp` wraps existing objective, fuel, debris and counter logic; only grouped non-objective structures acquire cause/side, shared HP and bounded stress. No automatic chain collapse. Stress capped at .45 local; low aggregate integrity adds at most .20 to damage multiplier.
- `structureContact` uses local circle-vs-oriented square resolution; player rams gate on inward movement and section-specific cadence (.36s walk or once per dash serial). Current nominal damage 2.5/5.5/9 walking and 12/25/44 dashing for weights 1/2/3, with material/speed/angle factors. Heavy immediate crush threshold preserved. Ruin slowdown/flattening uses matching footprint. `enemyStructureContact` retains contact damage rates for inward vehicle motion and tangent sliding. `structureLineHit` uses local slab intersection with projectile padding; broadphase grid encloses square corners. Existing nonstructure hit geometry untouched. Area blasts, placement and cover selection retain legacy radial approximations. Objective buildings retain legacy paths.
- `drawConnectedStructure` draws provisional seamless field, outer perimeter and exposed breaches, cause-specific damage and ruins. Shared with Structure Lab via ?inspect=structures; lab applies individual test impacts without a movement simulation, isolates effects/counters, and supports selection, footprint, type, weight and reset.
- Validation: both inline scripts parse; 8,962 assertions, 1,890 mock render calls; prior embedded raster assets unchanged. No real browser/device or Pages verification. Final warehouse sprite kit remains pending.

## Unified Asset Lab and hangar (v0.11.19)

Single Asset Lab entry and shared category navigation (Units / Vegetation / Structures / Hangar). Grouped unit selector preserves all 17 existing units; irrelevant controls hidden; advanced inspection and sprite components expandable. Structure direct-impact tests expandable; all prior damage controls retained. Direct `?inspect=assets` and existing preview links supported, with `apc-review.html` redirecting to `?inspect=apc`. Hangar Settings groups existing control nodes and preserves their handlers/storage; research and deployment untouched. No art or simulation changes. 172 mock UI/source checks passed; real browser/mobile and Pages verification pending.

## Urban structures (v0.11.20)

`drawUrban` is selected for office/apartments if the 176×170 urban atlas is decoded, otherwise prior procedural drawing; no simulation changes. New atlas has 22 named regions, shared warehouse effects/props guarded by warehouse readiness. Existing neighbor masks and stage determine trim, breach direction, equipment removal and rubble. `openStructureLab(initialKind)` supports `?inspect=office`, `?inspect=apartments`, `?inspect=urban`; load redraw guarded by connected canvas. Hangar defensively removes obsolete duplicate lab buttons and APC Review 01; live deployment issue reported by owner still requires live confirmation. 19,200 mock render cases, 521,919 assertions, two scripts parse. Real browser/mobile/Pages not verified.

## 8. Testing and deployment

Minimum checks for any change:
1. Read current main and inspect all relevant overrides. Verify only intended files/sections changed and embedded assets unrelated to change are preserved.
2. Parse both inline JavaScript blocks (e.g. extract and use Node --check or an equivalent JS compiler). Run a browser smoke test if possible. Check hangar, deploy, movement, aiming, attacks, pause/resume, shop, wave and sector transitions, death and research persistence as relevant.
3. For collision changes, compare candidate-based vs exhaustive hit detection over randomized and edge cases; test ties, dead objects, large radii, fast projectiles and objectives.
4. For art, inspect each component and actual live renderer at multiple angles/scales, animation, fire and death/wreck representation; verify anchors and hit radius, test mobile/desktop if available.
5. For performance, test a calm and dense combat scene on mobile with diagnostics; verify timing, rendering quality and warning visibility. Mock DOM/Canvas tests do not validate real GPU/audio behavior.
6. Branch, commit, PR, inspect diff, merge approved changes and check the Pages build/version when possible. Update docs and changelog. Never claim a test/deployment you did not observe.

Historical v0.10.7 validation: both scripts parsed; 9,000 randomized projectile collision paths matched exhaustive results, with 98.83% fewer candidate checks in that synthetic test; mocked Canvas/DOM gameplay ran 12 simulated seconds over 12 wall-clock seconds at 15 FPS, changed presets and paused successfully. Actual Android performance improvement was reported by owner, not quantitatively benchmarked. See PR #10.

## 9. Known technical debt

Single large HTML file, historical overrides, base64 payload and all-in-one simulation/rendering make changes harder to isolate. Eventual modularization and automated test harness could help, but are proposed future work, not permission for a rewrite. No verified persistent CI/browser performance suite is established by this baseline. Additional opportunities: profile AI movement scans, audio node churn, wreck rendering and sprite sizes. Preserve public compatibility, approved visual geometry and mobile gains.


### Tank art (v0.11.4)

- Approved independent tankReviewHull and tankReviewTurret are rendered by drawTank in combat and Asset Lab. Native +X, independent headings, existing radius-25 muzzle, fallback to legacy art until ready. Uncrushed tank wrecks use new hull with preserved aspect. Other vehicle sprites and all gameplay unchanged. Real device validation pending.


### APC art (v0.11.6)

- Approved drawAPC shared by combat and Asset Lab. Ramp render progress uses existing phase 1 and initial unload action timer; closes after last passenger. Uncrushed wrecks use approved hull. Collision radius 21 and existing projectile origin/AI/roster unchanged; legacy art fallback retained.


### Light vehicle art (v0.11.7)

- drawLight renders approved 72×42 and 52×34 WebP components at independent headings, muzzle radius 16 unchanged. Used in combat and Asset Lab; uncrushed wrecks use new hull. No AI, collision, stats or projectile changes. Legacy fallback retained.


### VTOL art (v0.11.8)

- drawVTOL/ vtolGeometry share approved 61×100 native +X airframe and 32×32 hub-centered rotor in combat, wrecks and Asset Lab. Wingspan 2.6r, body native aspect, rotor diameter .238 of wingspan, anchors at local x .038 of body width and y ±.323 of wingspan. Draw two opposite-rotation blade copies under static body; phase based on existing elapsed simulation time. Preserve bank, bob, crash scale and offset shadow. Wreck rotors stopped. No changes to collision radius 24, enemy AI, existing independent aim direction/projectile origin or airstrike jet. Legacy sprite fallback retained.


### Mortar batteries (v0.11.15)

- `addMortarContacts` runs after radio additions and before formation grouping. Targets 0/2/3/4/6 crews by wave bands 1/2–3/4–5/6–8/9–12; skips added mortar squads on air superiority. Reallocates three ordinary infantry from eligible 6+ squads or adds a new 3-member descriptor. `buildFormationPackets` extracts mortar groups into 2–3 squad packets, keeping early radio and final boss handling.
- `spawnFormationGroup` shares one battery object per mortar packet and assigns each mortar a slot. `mortarImpact` groups game strike targets for 4.5s with distinct offsets, first-shot readiness staggered; existing warning, damage, reload and strike resolution unchanged. Crew losses reduce future volleys; already scheduled impacts persist as before. Distinct batteries never share state. Existing spawn fallback can separate the formation.
- 1,800 synthetic planner checks, 7,200 actual wave-plan checks, 100 shared impact cases, two mock battery attachment cases, syntax and art/objective preservation passed. No real-device or full-run balance verification. Owner prefers direct public release after scoped checks.

### Staged optional objectives (v0.11.14)

- `OBJECTIVE_CONFIG`, `newObjective`, `objectiveApproach`, `activateObjective`, `updateObjective`, `objectiveEnd`: pending (7s) → incoming (4s) → active → deliver (supply only) → complete/expired. Timer does not tick before active; reward idempotent. Safe site selection uses bounded random then grid search, coast water and occupied prop exclusion. Destruction target spawns only on clear landing; hold 3s and reroute once if blocked, otherwise cancel. Existing radar jam and HP preserved.
- Supply pickup sets new extraction location and minimum remaining 30s; actual delivery grants reward. Hold uses 110 radius/8s/42s as before. Existing eligible waves and rewards retained. Wave-clear salvage transition capped at 18s for unfinished objectives, shortened to 6s maximum on resolution; weapon firing allowed during intermission only for active live destruction targets. Unfinished objective expires at refit.
- `drawObjectiveWorld` via drawStrikes wrapper and `drawObjectiveMarker` via draw wrapper render provisional parachute, cargo, antenna, pod, progress and offscreen direction. Existing approved sprite data untouched. No final objective sprite generation. Both scripts parse; 24 map/type scenarios, three edge scenarios, 72 mock canvas cases, eight intermission fire gate tests. Real browser/device/pacing/deployment unverified.

### Vegetation rendering (v0.11.13)

- `IRONFALL_VEGETATION` is embedded from the archived `assets/vegetation.js` data, 21 alpha WebPs, max 112 px, 153,746 decoded bytes. No new network runtime dependency. `vegetationPools` maps existing sector IDs to families; `vegetationFamily` uses a deterministic hash of position, no RNG. `makeWorld` wrapper assigns visual family after the previous generation pipeline. `drawVegetation` uses existing radius, heading and dead flag, preserves aspect ratio, centers within diameter 2r, retains fallback.
- No changes to prop health, collision, damage, crushing, spawn counts, road clearance, structures or destruction flags. Snow families preview-only; no snow map. 13 family previews with 11 active families. Some families reuse debris; one destroyed state is used for weapons and crushing.
- Vegetation Lab is a static canvas gallery with environment filter, zoom, rotation, collision circle and shared render helper; no ongoing RAF. 21 checksums, 19,200 selection tests, 312 render/geometry tests, fallback and both scripts parse. Browser/device and live deployment verification pending.

### Fixed gun emplacement integration (v0.11.12)

- `emplacementArt` defines three approved alpha WebP textures and radius-relative geometry, native +X. `drawEmplacement` renders base at body heading, gun at existing aim and dedicated wreck at base heading. Asset Lab uses same function; optional pivot and muzzle guides, idle/traverse/fire/destroyed modes. Missing images and crushed wrecks fall back to prior renderer. No changes to enemy AI, hitbox, firing, stats, salvage or destruction.
- Muzzle artwork extends 1.29797r from pivot while legacy projectile origin remains r. Destroyed art has fixed broken barrel angle. Both scripts parse, 432 mock draw/transform cases, two fallback cases and three checksum verifications passed; browser/device and Pages validation pending.

### Specialist infantry integration (v0.11.11)

- `infantryArt` maps each role to its approved independent upper body and native +X draw geometry. All five use the original boot texture and unmodified `infantryPose`/`rifleFeet` math. Displacement snapshots/pose updates include every `isInf` role; combat and preview call the same renderer. Legacy sprite fallback remains. Rocket pose uses existing lockAngle during windup; lock line retained, radio/mortar setup cues render only, strike logic unchanged.
- No changes to stats, AI, spawn roster, projectile origin, damage, timing, collision or wreck handling. Mortar sprite is a carried mortar, not a deployed animation. Existing muzzle-origin mismatch and brief visual aim lag remain. Four asset hashes verified, 160 render cases, 10 cue cases, 20 displacement scenarios, both scripts compile. Browser/mobile and Pages verification pending.

### Rifleman locomotion and specialist preview (v0.11.10)

- `infantryPose`, `rifleFeet`, and `drawInfantry` are shared first-script render helpers. The rifleman-only update/death wrappers snapshot positions and update `infantryVisual` after original simulation; movement displacement drives forward/reverse/lateral/pivot gait. Hip/torso twist ±35°, hips 180°/s, upper body 300°/s. No change to AI, projectiles or collision. Legacy rendering fallback and wrecks retained.
- Specialist variants are Asset Lab candidates using shared base plus procedural equipment; existing specialist combat rendering unchanged. The visual rifle tip extends beyond the legacy shot origin and visual aim can temporarily lag the simulation aim; resolve separately if desired. Both scripts parse, numerical and mock renderer checks passed; actual device performance and deployment unverified.

### Enemy mech lower-body alignment (v0.11.9)

- Derived recolored hostile/boss leg pairs now preserve native +X, mirror only Y on right instance from canonical left donor. `enemyLegPose` uses matched dimensions and narrower symmetric centers, alternating stride; `drawEnemyLower` draws the centered chassis and links to moving hip positions before legs, weapons and independently rotating torso. Player sprite geometry unchanged. Wrecks use full leg/torso assembly, no weapons. Existing enemyMechMounts, muzzlePoint, gait cadence and collision unchanged. 722 geometric checks, scripts parse; actual visual review pending.

## Bunker structures (v0.11.21)

`drawBunker` selected for bunker only when 198×128 embedded atlas decodes. `bunkerTrim` uses existing N/E/S/W mask and directional gap; `bunkerRuin` omits interior shell edges next to dead neighbors. `bunkerEquipment` uses deterministic placements; `?inspect=bunker` selects the same combat renderer in Structure Lab. No simulation edits. 11,520 mock renders and 43,776 validated raster draw calls; both inline scripts parse. Real browser/mobile and Pages unverified.

## Surface decals (v0.11.22)

`structureSurfaceDecals(stage)` returns true only at stage 1. Warehouse, urban, bunker and procedural render paths use it to gate gunfire/heat surface marks; stage 2 keeps severe damage art. No simulation edits. 5,376 mock checks passed, both scripts parse, embedded images unchanged; actual browser/mobile/Pages unverified.

## Rural house structures (v0.11.23)

`drawRural` uses the 116×88 embedded atlas when ready for `house` only. Ridge follows footprint row count; perimeter masks and live-neighbor state determine eaves and ruined edges. `?inspect=house` / `?inspect=rural` selects shared renderer. Stage 1 only surface decals; unchanged physics. 11,520 mock cases before final wall dimension correction; final scripts parse. Browser/mobile/Pages unverified.

## Adobe structures (v0.11.24)

`drawAdobe` uses the 116×104 embedded atlas when decoded for `adobe` only. Existing desert house conversion retained; masks, sparse deterministic equipment and neighbor-aware ruin edges. `?inspect=adobe` selects shared renderer. Stage-one-only surface decals, no simulation changes. Both scripts parse; 11,520 mock cases and 35,520 raster calls passed. Real browser/mobile/Pages unverified.

## Workshop structures (v0.11.25)

`drawWorkshop` uses 116×116 embedded atlas for `workshop` when decoded, otherwise procedural fallback. Original footprint and neighbor masks, deterministic props and shared warehouse equipment. Stage 1 gunfire uses punched roof, heat uses burn overlay; both omitted at stage 2. Two structural breach variants and ruin/rubble. `?inspect=workshop` uses shared combat renderer. Both scripts parse; 11,520 mock cases and 33,024 raster draws passed; prior embedded images unchanged. No simulation changes. Live browser/mobile and Pages unverified.

## Map composition phase one (v0.11.27)

`composeBattlefield(map,sectorIndex,width,height,road,rng)` returns props, terrain and district bounds; complete building groups accepted atomically. Final `makeWorld` resets sector props/terrain/wrecks/strikes, assigns vegetation families and calls `initStructures`; original road coordinates and terrain cache identity retained. District pads rendered in cached terrain. 480 seeded final geometry cases; 240 coarse heavy-chassis reachability cases before fuel adjustment, all road centerlines connected, forest worst free area 93.98%. No real browser/mobile playtest. Density and objective/AI interactions need actual playtesting.

## Map composition phase two (v0.11.28)

`battlefieldRoadPlan(map,width,height)` supplies primary polylines, road widths and axis setback bands. `composeBattlefield` reserves primary and accepted local lanes using `roadDistance`, returns road/parking descriptors along with props/terrain/districts. `drawStaticTerrain` paints shoulders, pavement, clipped raster texture, main-road centerlines and parking marks once per existing terrain cache rebuild. Existing collision, AI, combat and sector persistence unchanged. Roads have fixed map-specific topology; city/industrial blocks are still orthogonal. 360 seeded geometry maps and 180 grid reachability maps passed; forest worst free-area coverage 96.49%; no sampled road centerline inaccessible. No actual browser/mobile/Pages test. Prop density and balance need playtesting.

## v0.11.31 — Barriers, fences and gates

- Eleven independently cropped, depth-compressed sprites from the existing environmental sheet, 116×88 alpha WebP, archived in assets/barriers-atlas.json and embedded. Concrete, sandbags, HESCO, fence and static gate panels with damage/wreck variants. Sandbag/HESCO destroyed states reuse darkened damaged crops; fences/gates use darkening for intermediate damage. Compact artwork and circular crate collision remain provisional; no opening gate mechanic or continuous fence collision.
- Discrete cover runs in urban/industrial/fort districts, existing roads and prior props preserved. 360 seeded map comparisons, 6548 new prop clearance checks, 60 mock renderer cases; both scripts parse. Actual browser/mobile/Pages not verified. Asset Lab: ?inspect=barriers.
- Next: utilities/infrastructure, parked vehicles, then explosions/impacts, then projectiles. Mortar pivot deferred.


## v0.11.32 — Utilities and infrastructure

- Six extracted utility types plus a fallen-pole crop, 100×64 alpha WebP, archived in assets/utilities-atlas.json and embedded. Source tall fixtures are near-frontal, compressed to short projected silhouettes rather than true overhead art; compact sprites are provisional. Intermediate damage darkens art, dead poles lie sideways and other dead fixtures use existing industrial debris. Existing crate HP, crushing and collision rules; no power network, electrical hazards or lighting mechanic changes.
- Sparse utilities at district edges and settlement corners; existing roads, parking, prior props, terrain and district layouts unchanged in all 360 seeded comparisons. 9045 utility clearance checks and 216 mock render cases passed, both scripts parse, prior image payloads preserved, atlas transfer hash 43af2633. Real browser/mobile/Pages unverified. Shared Asset Lab: ?inspect=utilities.
- Next: parked vehicles and wrecks, then explosions/impacts, then projectiles. Mortar pivot deferred.


## v0.11.36 — Continuous road corners and junctions

- Rounded forest/desert centerline bends using sampled quadratic fillets (105-unit maximum trim, endpoints and conservative district bands unchanged). Placement, access-lane connections and rendering use the same sampled polyline. Urban primary geometry unchanged.
- Road shoulder, secondary pavement and primary pavement each use a nonzero-winding union of segment corridors and interior vertex disks. The pavement texture is clipped to the combined road network once, removing double-blended texture overlaps and untextured corner wedges. Primary pavement is continuous at secondary junctions; paved main-road centerline markings stop at crossing streets and entrances. Rendering remains in the static terrain cache.
- Road-network Asset Lab (?inspect=roads) uses shared road painting, deterministic sample map, map/close-up views and optional schematic building footprints and texture. This is not a live combat preview.
- Both inline scripts parse; 360 seeded map-generation checks, 240 exact unchanged urban worlds, 1,187,643 prop-to-road clearance checks, 18 mock render passes (one texture clip and texture call each), 29,205 lane-marking segment checks pass. Maximum sampled rural centerline displacement 5.94 world units; all 32 prior image strings retained. Browser rendering, Android performance and Pages publication not verified.
- Next: continue district/map composition, improving intentional parking access, varied settlement and yard layouts and realistic cover without obstructing combat lanes. Mortar pivot remains deferred.


## v0.11.37 — District composition and connected parking

- Parking now has reserved, wider stalls and an 82-unit street-connected aisle; nonvehicle props cannot occupy stalls. Vehicles fill alternate stalls, including occasional civilian wrecks. Cargo and fuel yards share this access rather than duplicating parallel roads.
- Coast favors cargo/fuel yards, industry differentiates processing from storage, city office and residential block sizes differ, fortress motorpools and open-ended cover revetments, rural unequal groves and open fields. Yard equipment is constrained to its district. Cached district surface tints and parking marks use the same drawing functions as map preview.
- Road Network preview has seeded layout variation, district/parking close-ups and schematic footprints. Primary road geometry and all 32 image strings preserved. No changes to combat mechanics, enemy behavior, or weapons.
- 360 seeded maps, 1,405,086 prop-to-road clearance checks and 1,200 parking connections passed; both scripts parse. Average prop counts forest 185, desert 85, city 291, coast 240, industrial 246, fort 278. City/fort somewhat less dense than prior build, intentional for maneuvering; gameplay balance and actual visuals require review. Real browser, mobile and Pages publication unverified. Mortar pivot remains deferred.


## v0.11.38 — Deployment, long-range delivery, and combat performance

- Cargo delivery chooses clear destinations around 1,350 units away (minimum 950 from pickup and 900 from player); minimum delivery time 40 seconds, distance shown in HUD, post-wave grace extends during delivery. If no safe destination exists, objective cancels instead of placing cargo nearby.
- At waves 1/5/9 the mech descends for 1.8 seconds, with visible drop, landing dust/shockwave, then combat/control resumes. Wave clocks and objective timers do not advance during descent. Fixed turrets remain placed before arrival.
- Scheduled wave groups enter from outside the battlefield along primary road endpoints; coast excludes water-side entry. Mixed packets share an ingress port, with diameter-based spacing; units follow entry trajectory before normal AI/targetability resumes. APC passengers retain local disembark placement. This may shift first-contact timing and formation shape, particularly at distant entrances.
- Cache ordered prop neighborhoods for movement collision checks, falling back to remaining original ordered scan on large displacements; use existing grid for laser and radio cover queries; group squad members once per tick. Limit supplemental burst particles according to preset. FPS diagnostics show sampled peak update/draw/frame gaps, catch-up steps, terrain-cache builds and build time. No claimed FPS gain without actual profiling.
- Both scripts parse, 32 prior art strings retained. 600 destination checks (1,293–1,353 units), 25,440 clear edge goals, 1,800 mixed arrivals and 83,280 sampled route points passed; tested mixed columns reached goal in <=4.95s under isolated movement. 9,000 broadphase checks, 91% fewer candidate visits in sampled maps, ordered fallback test passed. These are isolated tests, not live FPS/browser/mobile verification. Pages publication unverified.
- Follow-up performance priorities: real-device profiling with diagnostics, dynamic enemy separation spatial index if CPU-bound, particle pooling/budget for all supplemental smoke, atlas/bitmap decode and terrain cache profiling if render-bound, lower DPR if fill-rate-bound, amortized or worker terrain generation if sector-start spikes dominate. Mortar pivot correction remains deferred.

## v0.11.39 — Arrival and crash corrections

- Clip entering enemies to the 2400×1800 battlefield rectangle during ingress, including aircraft; the minimap omits off-map and dead enemy centers and clips markers to its frame. Reinforcement paths, timing, targeting, and formation logic are unchanged. Existing non-ingress rendering and attack warning markers are preserved.
- VTOL crashes level their bank as they descend; the persistent wreck, including debris and procedural fallback, inherits the final 0.38 visual scale. Wreck collision radius, weight, salvage, crash damage and other units are unchanged. The VTOL wreck's physical radius remains larger than its visible silhouette until the general scale/collision audit. The crash preview uses the same scale constant.
- Both inline scripts compile; 1,560 mock ingress draw/bounds cases (four directions, 65 positions, repeated for six environment labels), 16 mock VTOL transform/radius cases, ordinary enemy and tank bypass checks, and exact preservation of all 32 embedded image literals passed. These are isolated source/mocked rendering checks, not real browser, pixel, gameplay, Android, or Pages verification.

## v0.11.40 — Enemy collision optimization

- Replace both ordered enemy movement separation scans (normal and specialist/death movement) with a shared per-pass dynamic 128-unit center-cell index at 32 or more enemies; retain exhaustive scans for smaller forces. Query conservatively using the largest ground radius plus a 32-unit drift margin. Candidates sorted in original array order; if a push exceeds the margin, resume the full original scan strictly after the last candidate. Relocate units after each sequential turn, including ingress and early continue; synchronize newly appended APC passengers before the next query; preserve active-combat snapshot and death-sequence live-array iteration. Reset the index on early exit. Exclude aircraft only as separation candidates, as before; preserve radii, formulas, random draws, prop/projectile broadphases, pathfinding and combat behavior.
- FPS diagnostics show separation candidate visits / equivalent full-scan visits and drift fallbacks over the existing half-second sample. These count candidates, not CPU time; allocation/sorting costs and crowded-cell density still matter.
- Both scripts compile and all 32 image literals are unchanged. 224 seeded synthetic sequential movement scenarios (8–300 units, 12 steps, dispersed, clustered, dense pile and map-edge positions, both actual separation formulas, snapshot/live iteration, mixed radii, dead/air/ingress units and appended infantry) matched exhaustive trajectories exactly; 276,864 initial-unit turns, 3,187 drift fallbacks, early break/exception cleanup passed. Aggregate visits 13,700,814 vs 44,099,951 (68.9% fewer); for indexed cases alone: dispersed 97.7%, formations 82.7%, pile 29.9%, edge 65.5% fewer candidates. Synthetic workload only; no browser/mobile FPS claim, no full gameplay validation, Pages publication unverified.

## v0.11.41 — Particle and memory optimization

- Global supplemental FX budgets across every dot, incidental smoke and raster-impact producer: Performance 230 total (150 dots, 64 smoke, 48 raster), Balanced 420 (280/112/80), High 650 (440/176/120). The shared total and per-type limits both apply; switching presets immediately trims excess optional visuals in original order. Fireballs, rings, beams, jets, text, muzzle flashes, strike warnings and all 24 puffs of player tactical smoke retain their original behavior. Smoke damage mitigation, strikes and all other mechanics unchanged. Supplemental smoke and debris may be less dense in crowded scenes; the existing shared random stream may diverge when optional burst admissions differ (no combat formula changes).
- Pool short-lived dots, smoke and supplemental raster impacts (up to 700 inactive objects retained); initialize all fields on reuse. Expire effects via stable in-place compaction rather than allocating a filtered array every simulation step. Recycle on run/sector reset and temporary Structure Lab cleanup; preserve the old active array during preview. Protected nonpooled visuals remain allocated normally. Diagnostics show reuse/new/drop counts per half-second and inactive pool size.
- Both scripts compile, all 32 embedded images identical, and no raw dot/smoke/raster push sites remain. Synthetic saturation tests hit totals 230/420/650, retained all 24 tactical smoke and six protected effect types, verified expiry/order, preset downgrade, preview isolation and cross-type field reset; 674 pooled objects allocated and 1,549 reuses in that sequence, with zero new allocations during the final 200 sequential reuse operations. Nine individual class-cap tests and 18,000 randomized admission/expiry/preset operations passed with exact counts, no active/pool aliases. These are isolated source tests, not a measured browser memory or FPS gain. Browser/mobile and Pages verification pending.

## v0.11.42 — Gameplay scale and visual consistency

- Approved scale-audit scope: infantry art uses 0.68 of its original linear dimensions, including the existing casualty renderer and Unit Lab muzzle/anchor display; deployed mortar equipment and offset use 0.85. Rifleman upper art width (including equipment) changes 26 → 17.68 world units. Parked vehicles use fixed art lengths by kind (sedan 25, pickup 27, van 29, cargo truck 36), independent of placement radius. City sedan previously 19.5; city/industrial pickups now share visual dimensions. Civilian wrecks preserve source aspect ratio and fit inside the intact vehicle's width and length. Player wrecks preserve actual chassis and world scale using existing mech assembly sprites; VTOL final crash/wreck scale remains 0.38. No new art, physical radii, placement, movement, weapon ranges, damage, or targeting changes. Smaller infantry and enlarged cars intentionally introduce visual/physical differences; assess in play before considering collision revisions. Temporary fallback infantry art retains old size if approved textures fail to load.
- New [Scale comparison](https://breytont.github.io/IRONFALL/?inspect=scale&v=0.11.42) Asset Lab page: 47 examples (23 unit/civilian, 9 wrecks, 12 environment, 3 objective placeholders), same world scale and shared runtime draw functions, group selector, 1/1.5/2× zoom, optional physical-radius overlay, ruler, refresh and async art redraw. Building/vegetation specimens use representative dimensions; this is not a universal real-world meter calibration. Preview context restored after enemy/wreck draws; neutral preview player state. Objective sprites, mortar pivot, gait lift and AI navigation remain deferred. No broad resizing of approved mechs, military vehicles, buildings or trees without live feedback.
- Both scripts compile; all 32 original image payloads preserved; 16 vehicle aspect/bounds checks, 30 mocked infantry render cases, 8 wreck cases, 30 group/zoom/radius preview configurations (780 shared-renderer dispatch calls) passed; all preview mock context/state cleanup passed. Static source and mocked rendering only, not real browser pixel inspection, actual Android legibility, collision feel, or Pages verification. The scale values are provisional until owner playtests.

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


### v0.11.45 casualty rendering

The CASUALTY45 archive is embedded in index.html and separately stored in assets/infantry-casualties.json. drawInfantryCasualty(c,w,spots) selects a ready role-specific texture; drawWreck retains the previous fallback. Mortar wreck equipment uses the recorded world base position and existing mortarGeometry width, with a provisional pivot. Scale Lab and Unit Lab use shared renderers; no changes to collision or simulation. Source checks only; no real browser or device validation.


### v0.11.46 objective hardware rendering

OBJECTIVE_ART46 embeds five images, mirrored in assets/objective-hardware.json. objectiveSpriteReady checks expected dimensions; drawObjectiveSprite preserves aspect ratio and independent pivot rotation. objectiveAntenna draws base and head only when both are ready, otherwise the previous complete fallback. objectiveCrate, objectivePod and drawSupplyCanopy use the same image-ready fallback pattern. Existing drawObjectiveWorld phase logic and drawObjectiveMarker carried-cargo rendering are unchanged except canopy render dispatch. The Scale Lab uses the shared renderers and refreshes on image load. No changes to simulation or collision. Source/mock tests and static contact sheet only; no live browser or Pages verification.


### v0.11.47 radar installation

RADAR_ART47 embeds three matched transparent WebPs, mirrored in assets/radar-installation.json. drawRadarInstallation runs first in the final drawProp wrapper, matches building objective radar only, checks sprite readiness and uses a shared world-size/base pivot. radarState preserves the legacy HP<90 damage threshold. Crushed state is a darkened destroyed image; other objective graphics remain unchanged. Scale Lab exercises the shared drawProp path and fixes dead flags for four parked wreck examples. No simulation or collision changes. Mock/source checks and static image review only.

### v0.11.48 — Depot and parked wreck continuity

`DEPOT_ART48` embeds four verified WebPs, with matching depot crop, preserved HP threshold and loading fallback. `drawExtraction48` renders a 46 wu non-blocking pad only in the supply delivery phase; the existing marker remains a fallback. `drawParkedVehicle` uses `parkedVehicleGeometry(kind,kind)` in every state. `parkedWreckTexture48` lazily caches the four tiny model-specific charred canvases using `parkedDamagePixels48`, preserving source alpha; no per-frame pixel work or collision changes. Legacy shared wreck atlas retained but no longer selected. Military wrecks unchanged. Browser/device performance remains unverified.

### v0.11.49 — Recon wrecks

`RECON_WRECK49` embeds three static WebPs; `drawReconWreck49` handles only light recon wrecks and otherwise delegates to the previous renderer. Separate hull and turret share the living draw dimensions and stored relative turret angle. Crushed uses a single matched hull texture. Combat and Unit Lab use the same helper. No simulation or collision changes; live browser/device validation pending.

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

## v0.11.62 individual infantry tactics

`infTacOrder`, `infTacChoose`, `infTacLOS`, and `infTacCanFire` separate movement intent from `infNavStep` collision navigation. Each unit owns a cached tactical decision, temporary retreat state and flank cooldown. Candidate points must be valid infantry footprints and have the intended projectile visibility; direct paths receive a scoring preference, but phase 1 navigation can route around obstacles. Five decisions per simulation step, at most six local cover objects with three candidate points each, or seven local arc candidates. Blocked direct-fire checks retry after 0.16–0.26 seconds. Test with `node tests/infantry-tactics.cjs` and `node tests/infantry-navigation.cjs`; isolated geometry/movement tests do not establish browser balance or mobile frame rate. Charge movement and deployed mortar behavior remain unchanged; phase 2 vehicle/mech work is pending.

## v0.11.63 individual vehicle tactics

`vehOrder`, `vehSteer`, `vehLane`, `vehHull`, `apcOrder`, `vtolOrder` and `vtolBreak` add per-unit decision states without replacing the contact system. Four shared budget slots per step cover local swept footprint steering, firing lane evaluation, dash clearance and APC rear-exit checks. Steering probes a short forward segment and at most six alternative headings; no global routing guarantee. Tank hull orientation turns at 1.8 rad/s while reverse preserves forward armor orientation. Mech dash has a fixed heading and cooldown without invulnerability or bonus damage. APC unload and VTOL warning/volley states remain in specialAI. `node tests/vehicle-tactics.cjs` extracts the actual runtime functions and checks isolated decisions and mocked specialist transitions; full browser/device integration remains untested. Phase 3 will introduce persistent group coordination rather than merely spawn packets.

### Persistent group coordination (v0.11.64)

`spawnFormationGroup` attaches one `ca64` object per packet to actual spawned units; APC unload attaches passengers to that same object. `ca64Refresh` rebuilds active armor, loaded carriers and unbroken non-charge infantry lists each simulation step, with no global group registry. `ca64Escort`, `ca64Screen`, `ca64AirApproach`, and `ca64CarrierSupport` generate bounded world-clamped movement intentions; `ca64ApplyScreens` updates mortar formation goals after `updateSquads`. Active fire and movement state machines and existing collision/path budgets remain authoritative. `node tests/combined-arms.cjs` extracts the helper block for isolated regression. Formation cohesion and mobile performance are not measured by this harness.


## v0.11.65 — AI phase 4: encounter diversity, veterans and boss escorts (provisional)

- Waves 8 and 12 reserve existing armored units, a non-charge infantry squad and light/air support for separate boss-led packets. The Colossus now qualifies as a phase 3 armor anchor. The second final-wave boss gets a mech and VTOL escort when available; no new boss weapons, health, rewards or roster counts.
- Ordinary wave 5+ plans with sufficient remaining units randomly select one spearhead, rapid-response column or mech counterattack after the standard mixed formations. Special onslaught, mechanized and air-superiority identities and total original scheduled delay budget remain intact.
- From wave 6, selected individual veterans gain 20% HP for squad leaders or 25% for vehicles and a 12% shorter weapon cooldown; elite air controllers gain 20% HP and request a second marked strike 1.4s later, offset up to 220 units. Second strike is skipped if fewer than 175 units of separation are possible. No change to attack damage, global armor, baseline units or scrap. At most six promotions on wave 12, one per selected descriptor, with provisional painted gold hull/uniform marks rather than overhead labels.
- Both scripts compile; 119 original long quoted base64-like payloads unchanged. Isolated regression suites: 56,088 encounter checks across 2,160 seeded wave plans, 23 combined-arms, 32 vehicle, 175 infantry tactical and 16,650 navigation assertions. Real combat, visual distinction, balance, Android and Pages publication remain unverified.

`encounter65Escort` reserves groups before ordinary packet construction; `encounter65Reserve` runs after existing mixed reservations. `encounter65Elites` marks descriptors after packing; `encounter65Promote` changes one spawned instance, not ENEMIES definitions. `encounter65SecondStrike` offsets and bounds a separate warning entry in the existing strikes queue, retaining the normal request and strike lifecycle. No persistent save changes. Regression command: `node tests/encounters.cjs`.

## v0.11.66 tactical battlefield composition

`composeBattlefield` returns bounded `sites` alongside props, districts, roads and parking. A minority of suitable blocks become open tactical pockets with existing destructible cover and a connected 86–92-unit access lane. Sites are optional preferences validated against current props and existing objective distance/clearance rules; no objective is guaranteed a pocket. `ingressHistory` resets per wave and records packet-level port selection; reuse penalties and armor-width preference affect scoring only. Road Lab exposes schematic site rings and a tactical close-up. No new per-frame work. Run `node tests/battlefield-tactics.cjs` for seeded generation, clearance and selection checks. Live combat and Android testing still required.
### Compact command deck (v0.11.67)

The second script's commandDeck67 wrapper composes the already-bound base menu/shop DOM. Keep all original purchase and deployment controls attached to their nodes; moving nodes preserves their listeners. Chassis selection is a guarded direct selected-ID update; locked chassis preview never changes the active deployment. The shell uses a three-row grid (header, body, footer) with bounded fallback scrolling on the middle row only. Index/detail controls are ordinary buttons with aria-pressed and visible focus; selection persists across a refit rebuild and resets on the next wave. Research and settings are secondary hangar views; modifications are nested under the selected weapon rather than a separate global list. Do not attach simulation or animation work to menu layout. Browser/device overflow and touch behavior require real testing; mock-DOM assertions do not measure layout.

## Audio foundation (v0.11.70)

`assets/audio-engine.js` is a shared, standalone Web Audio module for gameplay and Sound Lab. Legacy profiles are rendered to 24 kHz mono PCM buffers on first use; the cache holds at most 96 variants. Every playback uses a new buffer source and gain, with optional low-pass filter and stereo panner, disconnected on end/steal/stop. A common dynamics compressor receives existing effects and music buses. Voice limits are provisional coarse-pointer 24 / other 48, effects only; the old score still schedules oscillators. Priority and gain determine stealing. Existing distance attenuation remains; selected combat hooks add direction/filtering. Sample-bank registration accepts decoded buffers; recorded sources and loading are future work. The old synthesized path remains available if module initialization fails. Preserve localStorage keys and browser gesture unlock. No external samples or paid assets in this version. Run `node tests/audio-foundation.test.js` for isolated mock coverage; real browser and device listening/profiling are required before final approval.


## v0.11.71 — combat bank (provisional)

`IronfallAudio.play` resolves registered samples first, then original combat PCM, then legacy presets. Nine combat IDs, three deterministic variants each, lazily rendered at 24 kHz into the existing bounded cache. Each report consumes one voice; bus, priority, mute and voice limit retained. Blast and enemy distance gain applied once in new path. Legacy layers remain as compatibility fallback. Sound Lab uses the same IDs. No third-party recordings or music. Browser/device listening and performance unverified.


## v0.11.72 — mechanical audio (provisional)

- Six original mechanical effects (light/medium/heavy footsteps, crush debris, dash thrusters and structure ram), 18 deterministic PCM variants. Weight-specific impact and actuator layers, movement-linked gait events, spatial enemy footsteps without double distance attenuation, bounded mixer and fallback retained. Sound Lab auditions the same bank. No gameplay or art changes; no paid assets.
- Isolated JS validation: 326 assertions using mock AudioContext, 3 inline scripts compile, 138 long embedded spans unchanged. No real audio audition, physical Android profiling or Pages verification.

Mechanical bank shares the 24 kHz cache and voice pool. Gait contact is still displacement-driven; player contact priority 3, spatial enemy contact priority 1. Structure ram uses existing damage cadence and plays only for the player during combat; crushing aggregates within a movement update. Legacy fallback retained for gait, crush and dash. No continuous movement loops yet.

## v0.11.73 — battlefield audio (provisional)

- Six original environmental beds (forest, desert, city, coast, industrial, fort) and eight tactical cues (rocket lock, VTOL, radio request, air strike, mortar, flyby, objective inbound/complete), 42 deterministic PCM variants. Four-second beds overlap by 0.4s at low priority; warning sounds share the bounded effects mixer at priority 5, flyby priority 2. Per-cue cooldown and distance filtering; no new AI or attack timing, no external audio. Sound Lab includes a warning-over-combat test.
- Isolated mock audio: 570 assertions; 3 inline scripts compile; 138 long embedded spans unchanged. No actual audio audition, Android profiling, or verified Pages publication.

Bed scheduling runs from the existing audio update, no new timers or persistent sources. Bed priority 0 can be stolen by combat; warning cooldown is per cue using AudioContext time and is reset on leaving play. All effects stop when leaving play or hiding the document. Existing settings and visual warnings remain authoritative; old oscillator score remains unchanged.

## v0.11.74 — original adaptive score (provisional)

- Original 150 BPM, drop-A-register industrial metal arrangement: two four-bar riff sections, four half-time boss bars, stereo distorted guitar synthesis, bass, drums/metal percussion and atmospheric stem. Quiet hangar/refit and combat-pressure gains; boss section switches at bar boundaries. Four synchronized PCM sources per bar, bounded twelve-bar cache, separate effects voice budget, existing volume/mute controls, stop on pause/end/death/background. Sound Lab provides live arrangement and pressure audition. No external recordings or paid assets.
- Validation: isolated score PCM/scheduling tests, existing audio foundation tests and inline-script compilation; actual listening, device profiling and Pages publication still pending.

`assets/score.js` renders 24 kHz PCM bars on demand (1.6 s each; max 12 bars; 4 stems, guitar stereo; approximately 9.2 MB PCM plus small instrument cache). It schedules in AudioContext time, prewarms one uncached bar per update when ahead of playback, and uses separate gain nodes for the stems and music level. The master routes to the existing compressor; it does not use SFX voice slots. A delayed update resets the transport rather than replaying a backlog. The previous oscillator score is a fallback if initialization/scheduling fails. No new gameplay timers, enemy changes or sprite modifications.

## v0.11.75 — battlefield mix feedback (provisional)

- Reduced six ambience class gains by approximately 55%, and mech step gains by approximately 30%, preserving chassis mass hierarchy and gait timing. Same-map wave changes no longer restart the ambience bed clock.
- Replaced pitched debris/ram components with irregular broadband impacts, grit and low noise; fallback crush uses noise only. Bomber flyby now uses a longer, louder broad turbine/engine wash, starts with the visible approach, and uses priority 4 (critical warning priority 5), wider audible radius and clearer filtering. Paired strikes have independent crossing triggers. Score, gameplay and art unchanged.
- Isolated PCM/mixer tests and inline compilation passed; actual listening, mobile profiling and Pages publication unverified. Mix values provisional pending owner feedback.
The aircraft cue is triggered on the 1.5-second countdown crossing per strike, not from rendering. The effects mixer retains its existing fixed voice/cache limits; aircraft priority 4 is below critical warning priority 5. Settings and score scheduling are unchanged.

## v0.11.76 — adaptive arrangements (provisional)

- Five original eight-bar arrangements: quiet/refit 72 BPM (no percussion), threat 96 BPM, standard combat 120 BPM, heavy assault 150 BPM and boss 84 BPM. Distinct motifs, note lengths, instrumentation and drum patterns, including clean synth and sustained distorted voices. No external recordings or paid audio.
- Weighted nearby active enemies drive pressure; ingress and distant enemies do not count. Escalation requires 2.5 seconds, de-escalation 5 seconds, with threshold hysteresis and bar-boundary switches. Explicit quiet and boss states switch at the next available boundary. Sound Lab can audition all five independently or use automatic pressure. Effects and gameplay unchanged.
- Score: 939 assertions passed; five tempos, 40 bars, PCM, state hysteresis, transport, cache, cleanup. Both game inline scripts and Sound Lab script compile; 145 long embedded spans unchanged. Byte-bounded 10 MiB bar cache; real listening, mobile profiling and Pages publication unverified.

`IronfallScore.renderBar(ctx,mode,index)` uses each arrangement's own exact PCM duration; `barSeconds(mode)` replaces the prior fixed duration. Four synchronized sources per scheduled bar, mode-local phrase cursor, LRU byte cap for bars (instrument samples separately cached), prewarm next likely bar and pending entry. State gains are scheduled at the bar boundary. `standard` is a fixed 120 BPM Sound Lab override; `combat` selects threat/combat/heavy using pressure hysteresis. Existing mute, pause, background and fallback behaviors retained. Run `node tests/score.test.js`.

## v0.11.78 — battlefield audio mix (provisional)

- Reduced seven tactical/mission cue gains by 45–63% (about 5–9 dB), softened warning attacks and reduced mortar pitch; air/mortar/low-hull warnings retain priority 5, informational cues priority 3. Aircraft flyby, ambience, footstep and score gains retained; enemy rifle gain raised from .12 to .14. Added cooldown-limited hull impacts, salvage pickup, supply latch, class/aux activation, APS intercept, low-hull threshold and area-secured cues. Consolidated existing touchdown layers into mass-specific single PCM voices; fallback retained. Sound Lab includes all new cues.
- No changes to AI, damage, objectives, economy, score arrangements or art. Source/mock tests and actual device listening are distinct; browser listening and Pages verification pending.

`feedback78` uses the existing effects bus and AudioContext clock; only successful mixer plays set the per-ID cooldown. No persistent sources or new timers. Low hull plays only on crossing 25% while alive; salvage coalesces pickups in a simulation step. Touchdown keeps the old legacy fallback. Keep noncritical alerts below critical priority and preserve independent aircraft flyby triggers.

### Phase 10 vehicle and mechanical audio (v0.11.79)

Four 1.15 s original rotor/engine beds are scheduled per vehicle family at most once per 0.93 s, with 0.20 s scans, 0.20 s fades, nearest living in-bounds non-ingress vehicle only, distance/pan/filter and idle/motion gain. They use priority 0 and the existing bounded voice mixer. No extra persistent audio nodes. Five chassis and three active auxiliary cues, structure destruction, enemy reactor failure and menu/refit feedback use original deterministic PCM. Refits confirm after actual scrap/reward changes. Five threat cue gains and collapse/reactor gains were reduced after measured PCM RMS review. Existing flyby and score unchanged. Mock PCM/mixer and scheduler tests passed; real audio output, browser and mobile listening still pending.

## v0.11.80 — weapon foundations / phase 1

- Baseline machine interval .19→.16, autocannon damage 27→28 and pen .16→.24, laser damage 17→15; railgun and guided missile base values unchanged. Enemy armor formula damage ×100/(100+2.25×armor×(1−pen)×facing); pen clamped, existing directional armor retained; no enemy-type damage multipliers and no changes to player armor. Full penetration/crushing and unarmored damage unaffected.
- Rocket 4×15, splash 50, interval .85, range 395, speed 530, spread .12, kick 2.1. Legacy milestones now 5/6 rockets; max six. Per-weapon volley state stores a snapshot of stats, aim, target distance, layer; first shot immediate, subsequent shots up to .075 s apart (bounded by rate). No wall-clock timers; pause naturally freezes; cancel on disabled firing or out-of-arc; clear on beginWave. Each projectile independent bounded sinusoidal heading with 0.16–0.30 rad baseline amplitude, 13–21 rad/s angular frequency, randomized phase and endpoint distance ±20 (clamped to effective range); no target tracking. Existing fixed-step swept lineHit and collision grids used. Each rocket trail capped at five samples, sampled at .04 s; reuse atlas at smaller scale and existing PCM rocket report per launch with .48 gain, no new asset payloads. Air/ground blast layers isolated; ground homing fallback excludes aircraft. Rocket blast can still overlap other rockets and needs real playtesting.
- Isolated source regression: tests/weapon-foundations.cjs (5,502 assertions in connector JS evaluation, two inline scripts compile). Actual collision function with mocked geometry/grid and effects, 27 burst count/timestep/distance scenarios, layer separation, obstacle and missile cases; raw ideal-hit DPS matrix across seven enemy classes, not actual combat TTK. No real browser, audio audition, Android profile or twelve-wave balance verified. Legacy level/mod/experimental and permanent research scaling unchanged for phase isolation except rocket count milestones.

## v0.11.81 — Field Engineering phase 2 (provisional)

- Stock weapons start at LV 1; each installed single-attribute component adds one level, up to LV 16 (15 installations). Removed automatic multi-stat growth, level 5/10 milestones and legacy independent mod trees. All component effects are additive relative to stock; frequency uses inverse cooldown, spread has five ranks, other attributes six, penetration clamps to 100%. Laser excludes irrelevant velocity/spread, guided missile alone gets tracking, explosives alone get blast; rocket remains four unguided staggered rounds. Existing chassis power, abilities, research and experimental rewards unchanged.
- Transitional deterministic component picker retains the existing armory layout, with one included and up to two paid installations per cleared-wave refit across all mounts. Refits remember the shared allowance through repairs, purchases, salvage and route return. Paid costs provisionally 42 + 8 × attribute rank + 4 × installed count, adjusted by research discount. No new permanent save fields. Phase 3 replaces direct selections with randomized weapon-specific offers; phase 4 finalizes interface and economy. These values are not balance-approved.
- Source checks: 488 component assertions, 5,502 weapon foundation assertions, both inline scripts parse. No interactive browser or physical-device playthrough, no live combat/economy balance or Pages publication verification. Reduced late-run weapon growth is intentional but may require enemy/economy adjustments; test before final tuning.

Implementation: `FIELD_ATTRIBUTES`, `FIELD_PATHS`, `fieldRank`, `fieldStats`, `fieldEligible`, `fieldCost`, `installComponent` are the phase 3 integration points. `fieldStats` returns a stock-derived snapshot; `getWeapon` applies chassis power before the existing research/ability/experimental wrapper. Refit allowance uses run-local `p.fieldWave` and `p.fieldCount`, initialized lazily; route navigation does not reset it. The existing `[data-mod]` DOM hook is retained only for the command-deck adapter, not the old mod tree. Test via `node tests/field-engineering.cjs` and `node tests/weapon-foundations.cjs`.

## v0.11.82 — Field Engineering phase 3 (provisional)

- Three distinct eligible attribute offers per mounted weapon, sampled without replacement using weapon-specific role weights. All applicable attributes remain reachable. Standard/Advanced/Military-grade/Prototype weights are 65/25/8/2 when uncapped; additive single-attribute budgets are 1/1.5/2/2.5 standard units. Near caps, grade selection is restricted to fitting budgets; a final half-unit is explicitly shown as Standard. Fewer than three offers if fewer attributes remain. One level per installation regardless of rarity, maximum LV 16, unchanged attribute ceilings.
- Per-refit offer book keyed by weapon type survives menu refresh, repair, route return and same-refit salvage/repurchase; only the installed weapon refreshes after use. New cleared-wave refit refreshes all offers. Unique wave/batch/attribute tokens reject stale or cross-weapon selections. Each card displays grade and exact effect; rank units may be fractional. Retains one included and up to two paid installations shared across mounts. Current costs are rarity-neutral; no reroll yet. Existing objective experimental refits remain unchanged until phase 5.
- Isolated actual-source validation: 201,866 offer assertions (72,000 generated offers and 240 simulated max-level progressions), 494 component assertions, 5,502 weapon foundation assertions, both inline scripts parse. No actual browser/mobile playthrough, wave economy balance or Pages publication verification. Grade budgets, role weights and prices remain provisional.

Implementation: `FIELD_GRADES`, `FIELD_WEIGHTS`, `fieldWeighted`, `fieldRollOffers`, `fieldOffers`, `fieldEffect` and `installComponent(w,token)` extend the Phase 2 engine. `p.fieldOfferBook` is run-local and refreshed lazily by wave; `w.fieldHistory` records installations for future UI. `fieldRank` accepts half-unit increments and `fieldStats` remains stock-derived. A reroll must invalidate only the selected weapon's cached batch, create new tokens and respect a separate explicit payment/limit. Run `node tests/field-offers.cjs`, `node tests/field-engineering.cjs`, `node tests/weapon-foundations.cjs`.

## v0.11.83 — Field Engineering phase 4 (provisional)

- Compact grade-marked offer cards, shared installation/reroll status, a separate Installed tab showing accumulated base-stat changes, rank ceilings and expandable grade history; 44px component action targets. Existing weapon and chassis purchasing retained.
- Two explicit paid rerolls per refit across all mounts, independent of the installation allowance. Only the selected weapon batch changes; stale/cross-mount tokens, unaffordable actions, capped mounts and out-of-refit calls rejected. Limits persist through repair, navigation and salvage/repurchase; reset on next wave. Reroll cost 25/45 plus 3 per elapsed wave (maximum 30), manufacturing discount applies. Paid installs cost 60 + 8 × attribute rank + 4 × (LV−1) + 8 per elapsed wave (maximum 80) + 15 for the second paid install, discounted as before. First installation remains included. Rarity-neutral cost and all Phase 3 grades/caps unchanged.
- Existing source suites: 494 component, 201,866 offer and 5,502 weapon foundation assertions; both inline scripts compile; 138 long embedded asset spans unchanged. New refit regression: Field refit: {"checks":2005,"scenarios":{"1":{"minPaid":21,"maxPaid":21,"minEnd":6402,"maxEnd":7000},"0.3":{"minPaid":14,"maxPaid":14,"minEnd":484,"maxEnd":685},"0.65":{"minPaid":19,"maxPaid":19,"minEnd":3217,"maxEnd":3623}}}. Scenario model uses actual roster planning, simplified collected-salvage fractions and repair/chassis/weapon reserves; excludes objective bonuses, APC passenger salvage and combat variance. Prices provisional; actual browser/mobile UI, combat pacing and Pages publication not verified.

Implementation: fieldPrice, fieldRerollCount, fieldRerollCost, rerollFieldOffers, fieldAllowance, fieldInstalled, fieldRerollControl. Reroll state is run-local; no permanent save changes. Run `node tests/field-refit.cjs` alongside earlier weapon tests.

## v0.11.84 — Weapon specializations phase 5 (provisional)

Successful optional objectives grant one specialization credit; unspent credits carry within the run, and the former automatic sector milestone credits are removed. In Auxiliary & R&D, each installed weapon has two fixed, visible alternatives, with one irreversible specialization per mount for one credit. Salvage destroys it without a refund. Specializations do not consume ordinary component levels, installation allowances, rerolls or scrap; weapon-specific sidegrades retain guided missile and unguided rocket identities. All values provisional pending live play.

- `EXP` maps a compatible weapon, display copy and stat transformation; `applySpecialization` modifies a fresh combat stat object after base progression/research/ability effects and clamps penetration. `installSpecialization` validates shop state, refit wave, mounted object identity, available credits and empty specialization slot. Rocket burst count flows through existing staggered launcher (three, four or six); missile stays single guided; laser refractor retains beam collision; airburst uses existing splash collision. `fieldInstalled` shows the specialization separately.
- Source-isolated checks: 237 specialization/objective/projectile assertions, 201,866 offer assertions, 2,005 refit assertions; both inline scripts parse. Live desktop/Android, actual combat balance, audio and Pages publication not verified.

## v0.11.85 — Advanced combat phase 6 (provisional)

Phase 6 adds three role-weighted, single-attribute components, all capped at five rank units. Critical calibration (machine gun, railgun, laser, missile): +5 percentage points per unit to double damage on individual enemy hits, max 25%; zero at stock. Impact disruption (machine gun, autocannon, railgun, rocket): +10 percentage points chance per unit, max 50%, to extend the enemy's attack cooldown by .5s infantry, .32s light/APC/VTOL, .16s heavy/turret, .08s boss; 2s shared per-target recovery across all mounts. No immobilization or cancellation of attacks already underway. Target link (autocannon, laser, missile, rocket): +3% crossfire damage per unit (max 15%) and 5% lower auto-aim squared-distance score (max 25%) against an enemy last hit by a different mounted weapon within 1.25s. Physical range and arcs still enforced. Crit and crossfire bonuses combine additively relative to the shot's damage. No effects on structures or non-player damage, and no stock damage bonus. Existing grades, caps, costs, specialization slots, weapon identities and permanent saves unchanged.

- `fieldImpact86` snapshots each projectile's weapon identity and advanced attributes; `combatHit86` wraps actual enemy-hit calls for bullets, beam, piercing and blast paths, while `resolveFieldImpact86` applies bounded additive bonuses. Enemy timers are run-local simulation timestamps; no persistent or asynchronous timers. `pickMountTarget` applies crossfire preference only after distance and arc checks. Per-target short critical/disruption ring cues are throttled and subject to a global FX limit. No independent crit-damage attribute: fixed double damage keeps the component budget and variance bounded.
- Source-isolated regression: 209,078 offer assertions, 2,005 refit assertions, 237 specialization assertions, 755 component assertions, 5,502 foundation and 54 advanced combat assertions; both inline scripts parse. No live desktop/Android, actual combat balance, audio or Pages publication verified.


## Phase 7 campaign balance audit (v0.11.86)

- Factory Refit grants one Standard damage component per purchased starting rank (up to two), with matching level and installation history. Previously research consumed weapon capacity without granting any attribute. Existing permanent research saves remain unchanged.
- Hardened-core belt now trades 5% damage and 5% firing frequency for +28 percentage points penetration; discarding sabot trades 10% damage and 5% firing frequency for +32 percentage points penetration and +25% velocity. Ideal direct-hit DPS versus infantry/tanks/bosses is respectively 90/104/105% and 85/102/105% of stock; prior penalties made both worse than stock against those armored targets.
- New [campaign regression](../tests/campaign-balance.cjs): 480 twelve-wave analytical scenarios (five chassis, zero/max research excluding unlock gating, 30/65/100% collection, all/no offered objectives, eight seeds across two route patterns), 18,994 assertions. Existing weapon tests passed 217,631 assertions, all inline scripts parse, embedded asset spans unchanged. Simulated 12–22 paid installations, 0–5 credits, peak planned roster 244 descriptor units, all scenarios max reactor under the chosen purchasing policy. Ideal single-target tank DPS grew 5.21–11.09× relative to each scenario's starter. These are not measured combat outcomes.
- Model assumes wave completion, fixed repair reserves, prioritizes weapons/reactor/components, omits other chassis and auxiliary purchases, uses descriptor-only salvage (excludes passenger/role/turret/prop extras), and excludes actual accuracy, AoE, range uptime, movement, armor facing, incoming damage and frame timing. Ending scrap 2,233–14,047 includes final-wave rewards and is not a live economy surplus measurement. Enemy difficulty, component cost, reactor scaling and mobile performance remain provisional. No actual desktop/Android or Pages verification.


## Campaign runtime and operation reports (v0.11.87)

- Routine HUD refresh now runs at 10 Hz during fixed-step combat instead of 60 Hz; explicit calls outside simulation and state, wave or player changes refresh immediately. Simulation step, enemy strength, weapon stats, economy and permanent saves unchanged.
- Local operation report JSON export on the results screen. Records chassis/research/graphics, per-wave starting, pre-clear-reward, ending and post-refit snapshots (including route bonus if already selected), kills, hull, loadout/component ranks, optional objective result, field salvage, repair spend, net hull losses and outcome. Emergency restoration can mask some lethal-hit loss. Combat-only animation callback gaps, CPU update/draw totals and peaks, draw counts and peak enemy/projectile/FX counts are bounded per wave. Callback gaps are not drawn-frame intervals; report has no external transmission or persistent storage. Actual export interaction and browser/device timings not verified.
- Source-runtime pilot (tests/campaign-runtime.cjs): actual fixed-step update loop, mock DOM/canvas/audio, camera geometry reproduced, direct refit purchases and deterministic input heuristic. Ten seed-1 runs: Wraith fresh/max cleared 5/8, Vanguard 5/7, Bastion 7/7, Kodiak 7/8, Longbow 7/7. All ended in defeat; no run reached wave 10. Fresh uses reactor-first purchases; max research uses diversified purchases, so research and purchasing effects are confounded. Bot does not deliberately complete objectives or use auxiliary equipment; unlocked chassis forced in fresh smoke runs. No human difficulty or FPS conclusions. Initial exploratory pilot had a static camera and is superseded.
- 236,625 existing weapon/campaign assertions plus 17 report/HUD assertions passed in source-isolated JavaScript execution; 10 runtime smoke scenarios completed, two inline scripts parse, 144 long embedded asset spans unchanged. No live browser, Android GPU benchmark or Pages publication verification.

For manual analysis, CPU update average = updateMs/samples; CPU draw average = drawMs/draws; approximate rendered FPS = draws*1000/wallMs. Excludes deployment, intermission, paused and terminal callbacks; no actual GPU duration. Do not use these values without nonzero sample denominators. Export on victory or defeat; new operations replace prior report. No change to research storage.

## Playtest refinement phase 1 (v0.11.88)

Removed the shared three-install ceiling; one free weapon component per refit, unlimited affordable paid installations subject to per-mount LV16 and attribute ceilings. The existing price formula extends unchanged (+15 scrap per successive paid purchase before discount); two paid rerolls remain independent, including after the third install. Offer tokens, equipment, enemy stats, drops and permanent saves unchanged. The simulation harnesses now exercise affordable purchases up to the actual component capacity, rather than stopping at three. Prices are provisional; actual desktop/mobile economy and Pages publication remain unverified.
