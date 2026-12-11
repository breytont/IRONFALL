# Phase 2 campaign pilot — initial evidence (2026-12-10)

Baseline: v0.11.101, no playable code changes. The owner is performing live tests while Phase 2 begins; Phase 1 acceptance is still open.

## Reproduce

```sh
node tests/phase2-campaign.cjs scout fresh 42 tactical standard 12
node tests/phase2-campaign.cjs scout fresh 42 legacy standard 12
node tests/phase2-campaign.cjs --matrix 12 > phase2-results.json
```

The matrix schedules 80 independent Node processes: five chassis, two research states, two seeds, two routes and two pilot policies. Both routes are tested with each seed. A shorter maxWaves argument (1–12) is available for smoke tests. Standard is forest/city/industrial; hazard is desert/coast/fort. Fresh means zero research perks, not the actual hangar unlock restrictions; max means all research perks set to their caps. Both policies purchase stock weapons from the same priority list; tactical uses range-aware movement, local obstacle candidate checks, projectile/strike risk estimates, objective and nearby salvage pursuit and affordable component comparisons across mounts. It is a local heuristic, not full navigation. Legacy is adapted from the previous runtime pilot. Both use the same real game simulation, a fixed 60 Hz timestep, seeded Math.random and mocked browser/audio/canvas. The comparison changes movement and spending together; RNG consumption diverges after different decisions, so equal seeds are not identical encounter sequences.

Per-wave summary includes observed damage by kind, kills, time, hull, low hull, peak enemies, objective phase/kind, active objective time, timeout, and end-of-wave scrap; full operation reports include routs, collected salvage, repair costs, loadout/refit snapshots, and decisions log includes purchased components and their offers, route rewards and remaining scrap. Damage attribution is observed positive HP loss, not pre-mitigation damage; emergency healing can obscure damage. Device frame measurements are not populated by mocks. End-of-run scrap may have been earned after the last shop and cannot all be treated as missed purchases.

## Initial runs

Six full-operation attempts executed the actual first inline script through the existing mock runtime, using injected file/CLI shims in a JS isolate (not Node child-process execution or live browsers). One-wave and truncated runs also passed. All six ended normally in defeat; none hit the 240-second wave timeout.

| Chassis | Research | Seed | Pilot | Route | Waves cleared | Objectives completed | Repair spend |
| --- | --- | ---: | --- | --- | ---: | ---: | ---: |
| Wraith | Fresh | 42 | Legacy | Standard | 4 | 0 | 125 |
| Wraith | Fresh | 42 | Tactical | Standard | 4 | 2 | 50 |
| Vanguard | Fresh | 1 | Tactical | Standard | 4 | 2 | 0 |
| Kodiak | Fresh | 42 | Tactical | Hazard | 5 | 2 | 100 |
| Longbow | Fresh | 1 | Tactical | Standard | 4 | 2 | 25 |
| Bastion | Max | 1 | Tactical | Hazard | 7 | 4 | 57 |

For paired Wraith runs, wave 1 ended with 51 vs 97 HP and wave 4 with 99 vs 128 HP (legacy vs tactical). Both died on wave 5. Different objectives were generated (supply vs hold), demonstrating RNG divergence. Tank damage was prominent in the failed waves, including approximately 195 HP for Vanguard on wave 5 and 160 HP for Kodiak on wave 6; fully researched Bastion suffered approximately 225 tank and 241 mech damage on wave 8. These results identify diagnostic scenarios, not proof of an unfair difficulty curve. No balance values changed. Compare human feedback and further runs; improve routing and spend/loadout policy where needed. A full crossed matrix, isolated Node matrix invocation, hardware frame timings, actual browser and deployment checks remain outstanding.

## Next

Run the complete matrix or balanced slices, compare matched samples, expand stock weapon priority variants and investigate waves 5–8. Track the owner-reported wheeled recon steering defect separately: car-like translation and turning, no stationary hull pivot, independent turret, collision/traffic and reverse behavior checks. Resolve or explicitly account for it before final vehicle-related balance conclusions.
