# IRONFALL — Technical Design Document

**Baseline:** v0.10.7, commit [68cd4a28](https://github.com/breytont/IRONFALL/commit/68cd4a28f33b178bf69ba0fc96db4de9f5904c8d), 2026-12-02.  
See [GDD](GDD.md) for intended gameplay and [HANDOFF](HANDOFF.md) for current task. This describes existing architecture, not an aspirational rewrite.

## 1. Runtime and distribution

Current playable game is a self-contained browser application centered on root index.html: HTML/CSS, vanilla JavaScript, Canvas 2D and Web Audio. Sprite data is embedded as base64 WebP (plus concept art and procedural fallback graphics). No build framework, server simulation or package install is required for this file. GitHub Pages hosts https://breytont.github.io/IRONFALL/. Desktop and mobile browsers are supported; Android is a priority test platform.

Serve the checkout locally with a simple static HTTP server (for example, python -m http.server 8000), then open http://localhost:8000. Test real browser behavior; direct file:// may differ in storage/security. Do not use network dependencies or replace the single-file deployment without an explicit migration decision.

## 2. Code navigation

The single file evolved through sequential extensions and overrides. A function declaration near the beginning may be wrapped or reassigned later; inspect all definitions before editing. Avoid dumping enormous base64 asset lines into the model context: locate source sections by symbol and inspect targeted ranges; preserve embedded strings byte-for-byte when unrelated to the task.

| Area | Key symbols / anchors |
| --- | --- |
| Configuration | MECHS, WEAPONS, ENEMIES, UPGRADES, RESEARCH, ABILITIES, AUX, MAPS, ROUTES |
| Lifecycle | setState, menu, startRun, beginWave, shop, routeMenu, finish, pause |
| Encounter planning | wavePlan, randomizeSpecials, spawn, spawnGroup, updateSquads, specialAI, groundMove |
| Simulation | loop, update, updateDeath, movePlayer, updateSystems, updateObjective |
| Combat | mountPosition, getWeapon, fire, updateBullets, lineHit, hitEnemy, playerDamage, armorFacing, explode |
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
- Current player composition: shadow, independently moving legs, first two arm weapons via beforeBody callback, torso, then optional third weapon above. mountPosition is the gameplay muzzle/mount position source; fire adds weapon-specific muzzle offset. drawMount, mechRender and Asset Lab must agree.
- The current raster renderer rotates the torso with body heading; weapons rotate independently. A separate limited upper-body firing arc system is not yet implemented. Do not mistake layer ordering for implemented firing restrictions.

## 4. Simulation and mechanics

v0.10.7 uses requestAnimationFrame with a fixed 1/60-second simulation step. Accumulate wall-clock delta, cap accumulated time at 0.20 s and allow at most 12 catch-up steps per callback. Render separately at the selected frame target; inactive screens render less frequently. At sustained extreme overload, bounded catch-up necessarily drops time, so the fix is not a guarantee against all slowdowns. Preserve pause/resume and state transition boundaries.

Projectile hit testing uses swept segments rather than only testing the final position. lineHit performs cheap axis rejection before segment-circle intersection. updateBullets uses a 128-world-unit collision grid for static props; the grid is rebuilt when the array identity/count changes. It indexes object extents and deduplicates query results while preserving original order. A dynamic enemy grid is used when at least eight bullets exist and a player projectile is present. Dead objects remain excluded at collision time. If introducing moving props, mid-pass movement or same-length array replacement, reconsider invalidation/index correctness.

Enemy movement still scans props and other enemies but rejects non-nearby candidates using cheap axis tests before distance calculations. Full dynamic movement spatial partitioning is not implemented. Do not change separation order or collision behavior without testing.

Damage, armor/penetration, unit weight, objectives, death and salvage are gameplay systems. Visual culling or particle reductions must never skip actual simulation, remove resources, change hit chance or delete gameplay-relevant wrecks. Keep damage/spawn constants stable during art-only changes.

## 5. Mobile performance contract

| Preset | Canvas DPR cap | Render target | Burst particles | Terrain cache scale |
| --- | ---: | ---: | ---: | ---: |
| Performance | 1 | 30 FPS | 40% | 0.75 |
| Balanced | 1.5 | 60 FPS | 70% | 1 |
| High | 2 | 60 FPS | 100% | 1 |

Mobile/coarse-pointer default is Performance; desktop default High. Device DPR may be below the cap. Graphics setting is available in hangar/pause. Performance mode simplifies night lighting but retains sprite artwork. Static terrain is cached by terrain identity, sector/route, scale and texture readiness. Draw only visible enemies, bullets, salvage and effects, with sufficient padding for telegraphs and beams. Keep warning markers visible even if a source is offscreen. Wrecks and destructible props already have viewport checks. HUD throttles within simulation to about 10 Hz; outside simulation it updates when called.

Diagnostics overlay reports rendered FPS, smoothed CPU update/draw durations and counts of enemies, bullets, effects and wrecks. CPU draw submission time is not GPU frame time. Test a dense wave and monitor sustained frame pacing and device heat before claiming a speedup. Don't lower resolution/quality further by default without evidence.

## 6. Persistence and input

localStorage keys: ironfall.v1 (meta cores, best wave, research perks); ironfall.graphics; ironfall.diagnostics; ironfall.mute; ironfall.audio.v10 (effects/music sliders). Maintain backward-compatible research and settings keys. Active run is not a durable cross-session save. Do not erase storage as a shortcut to fix a bug. Browser audio must be unlocked via user gesture. Touch events drive virtual joystick and dash; desktop keyboard/mouse use the same simulation.

## 7. Asset pipeline

The current RASTER10 source dictionary includes approved player keys scout/assault/heavy/marksman/breacher with _body, _legL and _legR suffixes; hostile and boss torso keys now contain the provisionally accepted runtime art. Their left/right legs are generated once at load by reversing and recoloring approved Longbow/Bastion silhouettes; old embedded leg keys remain fallback images. Weapon keys match WEAPONS IDs. Keep alpha, orientation, pivots and aspect ratio consistent. Inspect actual embedded artwork (or extract it into preview files) before replacing; old fallbacks are not an approval reference. For final assets, retain original source and optimized runtime representation in the repo when feasible. Avoid doubling the runtime payload with unnecessarily huge textures or storing encoded images repeatedly in docs.

The current Asset Lab previews all five player chassis, standard enemy and Siege Colossus using shared rendering paths. Hostile/boss visual mounts are not yet coupled to legacy projectile origins; the boss anchor overlay remains generic. It has walk/idle/turn/fire modes, zoom, pace, body and aim angles, ground/lighting, hit radius and anchor toggles. Extend that actual preview for hostile/boss artwork rather than implementing a competing mock renderer. See ART_GUIDE for detailed workflow.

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
