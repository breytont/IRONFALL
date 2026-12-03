# IRONFALL changelog

This is a concise living record, initialized 2026-12-02. Earlier milestones are reconstructed from code and available development history rather than an exhaustive historical release log. The Git commit history remains authoritative for exact changes.

## v0.11.2 — Escalation

- Veteran and elite enemy profiles, progressively introduced from wave 4, with readable rank pips and boss health bars.
- Timed vehicle/mech movement, telegraphed enemy mech dashes, more varied VTOL orbit behavior.
- More radio operators, staggered multi-aircraft strikes and a cap of four queued strikes.
- Bosses arrive during waves 8/12 with existing infantry and tank escorts, plus finite conditional reserve support.
- Preserves player stats, aiming, assets, graphics settings and per-unit salvage. Initial escalation was reduced after scripted stress tests.
- 24,574 assertions, 1,200 pre-escort plan tests and 3,600 final roster/escort plan tests passed. Scripted combat had mixed late-wave results; actual playtest/device validation remains pending.

## v0.11.1 — Combined-arms formations

- Larger infantry concentrations, tank/infantry formations, air-supported APC convoys, light vehicle patrols, mech assaults and VTOL wings.
- Reorganizes existing rosters into randomized, staggered arrival packets with a common approach direction and redistributed spawn delays; preserves all original descriptors, unit stats, APC payloads, special-wave identities, and aiming.
- Contact label in FPS diagnostics. No persistent escort AI introduced; local pressure and difficulty may still change.
- Both scripts compile. 6,480 randomized plan comparisons passed; mock-runtime placement and 30/15 FPS simulation tests passed. Actual device and gameplay balance validation pending.

## v0.11.0 — Weapon mounts and firing arcs

- Independent upper torso tracking, 240°/s initial turn rate; legs still follow movement.
- First two arm mounts ±75° relative to torso, third/top mount 360°. Auto aim selects eligible in-arc targets; manual aim holds fire when outside an arm arc.
- Shared mount and muzzle geometry for player/enemy projectiles, beams, and weapon sprites. Boss keeps three rounds, alternates the extra round between two visible guns.
- Asset Lab supports independent leg/torso/aim headings, player slot count, real mount/muzzle anchors and arc overlays.
- Initial arc/rotation values need actual playtesting. No embedded sprite changes or deliberate damage/rate/HP changes.
- Both scripts compile; 18,841 pure assertions passed; mocked DOM/Canvas gameplay ran at 30/15/60 FPS with correct elapsed simulation, firing and pause. Actual browser/mobile rendering and Pages publication not independently verified.

## v0.10.9 — Siege Colossus (provisional art)

- Integrated provisionally accepted Review 01 torso, reversed/darkened Bastion overhead legs and twin heavy weapons.
- Shared combat/Asset Lab assembly; existing gameplay, collision radius and three-projectile attack preserved.
- Both inline scripts compile; nine targeted gameplay/performance sections and unrelated sprite bytes unchanged. Browser deployment and actual mobile frame rate not verified.
- Next planned task: weapon mounts and firing arcs, when requested. Both enemy art assemblies may be refined later.

## v0.10.8 — Standard enemy mech (provisional art)

- Integrated the owner-accepted Review 02 torso and reversed, darkened overhead leg silhouettes; retained existing autocannon.
- Enemy combat renderer and Asset Lab share the same visual assembly. Leg processing occurs once at load.
- No intentional combat, collision, player-art or performance-setting changes. Legacy projectile origin retained pending weapon-mount work.
- Original high-resolution hostile torso remains unarchived. Next: Siege Colossus boss art.

## v0.10.7 — Mobile performance (2026-12-02)

[PR #10](https://github.com/breytont/IRONFALL/pull/10) · [Gameplay commit](https://github.com/breytont/IRONFALL/commit/68cd4a28f33b178bf69ba0fc96db4de9f5904c8d)

- Performance/Balanced/High graphics presets, persistent settings, mobile default Performance, opt-in diagnostics.
- Cached static terrain, viewport culling, lower visual particle density and simplified mobile lighting.
- 60 Hz fixed simulation timing with bounded catch-up; separate rendering target and throttled HUD.
- Projectile spatial collision grid and cheap enemy movement broadphase checks.
- Validation: scripts parse, 9,000 synthetic collision comparisons match, mock gameplay timing passes at 15 FPS. Owner reports improved Android performance. No measured device benchmark.

## v0.10.6 — Bastion preview

- Approved dedicated Bastion body/leg components integrated, completing the five player chassis visual pass.
- Asset Lab and modular weapon/body/leg assembly retained. Enemy final artwork remains pending.

## v0.10.x — Raster art and Asset Lab

- Embedded raster sprites, modular player chassis rendering, gait and weapon mounting, live inspection tool.
- Progressive player chassis refinement (Wraith, Vanguard, Longbow, Kodiak, Bastion).
- Adaptive synthesized audio and visual refinements.

## v0.9 — Visual identity and audio

- Atmospheric lighting and terrain, layered military hardware presentation, synthesized battlefield sound.

## v0.8 — Destructible battlefield

- Modular structures, ruin and wreck behavior, weight-based crushing, combat/death and environment improvements.

## v0.7 — Expanded design

- Five specialized chassis, class abilities, auxiliary systems, six environments and branching operation routes.
- Optional objectives, fortifications, research expansion, directional armor and experimental refits.

## Documentation baseline — 2026-12-02

- Added AGENTS.md and living GDD, TDD, art guide and handoff; expanded README.
- Documentation-only: no gameplay version change or art replacement.
