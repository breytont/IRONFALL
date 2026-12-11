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


## Expanded balance diagnostics — 2026-12-10

The pilot now supports independent stock purchase priorities: standard (heavy/laser/rocket), antiarmor (heavy/missile/laser), area (rocket/missile/cannon), with fallbacks and the original starter retained. These are purchase priorities, not enforced final builds or isolated weapon efficacy tests. Tactical steering and upgrade scoring are otherwise unchanged. The harness records spawned enemy types, active combat duration, enemy-seconds of armor exposure (tank/mech/boss), peak armored enemies and proximity within 400 world units. Exposure measures proximity, not line of sight or firing opportunity. Every executed refit now asserts a nonnegative closing balance and exact reconciliation of spending and route rewards.

Reproduce a balanced slice with `node tests/phase2-campaign.cjs --slice 1 tactical 12 standard`; individual runs accept an optional final loadout argument. The full matrix accepts an optional loadout argument and still spans 80 cases per profile. The actual runtime was executed in isolated JS contexts using the existing DOM/Canvas/audio mocks; native Node subprocess orchestration and actual device/browser validation remain untested. One repeated fresh Wraith seed 1 standard-route run produced byte-identical serialized JSON after the ledger assertion was added.

### Results (35 attempts, 215 wave records, 180 verified refits)

Chassis columns are waves cleared, in order Wraith, Vanguard, Bastion, Kodiak, Longbow. All attempts ended in defeat, no timeouts. These are 35 runs of this expanded sample, not 35 wholly new independent seeds; some configurations repeat initial report runs.

| Seed | Research | Route | Priority | Wraith | Vanguard | Bastion | Kodiak | Longbow | Mean |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Fresh | Standard | Standard | 5 | 4 | 7 | 5 | 4 | 5.0 |
| 1 | Fresh | Hazard | Standard | 4 | 4 | 5 | 5 | 4 | 4.4 |
| 1 | Max | Standard | Standard | 7 | 7 | 7 | 7 | 8 | 7.2 |
| 1 | Max | Hazard | Standard | 5 | 7 | 7 | 7 | 7 | 6.6 |
| 1 | Fresh | Standard | Antiarmor | 4 | 4 | 4 | 5 | 4 | 4.2 |
| 1 | Fresh | Standard | Area | 4 | 4 | 4 | 4 | 4 | 4.0 |
| 42 | Fresh | Standard | Standard | 4 | 4 | 5 | 5 | 5 | 4.6 |

Raw wave summaries, purchase decisions and operation reports are preserved in [tests/results](../tests/results/). Standard priority's mean in the fresh standard seed 1 group is 5.0 vs 4.2 antiarmor and 4.0 area. This is a small correlated sample; Longbow's standard and antiarmor priorities produce identical purchases/results in that configuration. RNG consumption diverges across decisions. Do not infer weapon superiority or nerf/buff individual weapons based on this alone.

Fatal wave distribution: wave 5 = 16, 6 = 9, 8 = 9, 9 = 1. All runs cleared sector 1. Maximum research improved survival on average, but all ten max-research runs failed to complete the campaign. In the 20-run balanced seed 1 standard-priority slice, mean cleared waves were 4.7 fresh and 6.9 max; the standard route averaged 6.1 and hazard 5.5 over both research states. These are descriptive, not population estimates.

Tanks were the largest observed fatal-wave damage source in 19 runs, enemy mechs in 15 and VTOL in one. Summed observed positive hull loss by kind: tank 36.84%, mech 31.46%, VTOL 12.49%, light 9.17%, remaining 10.04%. This excludes damage absorbed by invulnerability and can undercount emergency recovery; it is not a measure of all incoming attacks. Median armored proximity exposure in the fatal wave was 45 enemy-seconds. No claim about an individual projectile or cause of death is implied.

All 180 completed refit ledgers reconciled. Scrap remaining after the final refit (including route reward where applicable): minimum 6, median 65, maximum 201. At defeat: minimum 95, median 495, maximum 1443. The gap is consistent with accumulating salvage during a wave that cannot be spent until a subsequent refit. Do not treat end-of-run salvage as evidence of poor prior spending. There may still be room to optimize allocation or buy more affordable chassis offers; no economy constants changed.

### Decisions and next atomic task

- Keep difficulty, enemy HP/damage, repair costs, research and upgrade caps unchanged pending actual gameplay evidence and the steering correction. Wave 5/6 transition and wave 8 armor pressure are diagnostic priorities, not confirmed defects.
- Implement the owner's wheeled recon steering fix next, before final vehicle-related balancing. Preserve tank tracked movement, independent turrets, traffic separation, ingress, retreat and collision safety. Repeat targeted standard/hazard scenarios after implementation.
- Refine pilot threat handling (currently nearest-enemy-based, fixed preferred range ceiling, limited dash use), especially tank and mech approach/avoidance. Compare matched policies and inspect wave 5–8 spawn pressure rather than reducing armor globally.
- The 80-case full crossed matrix, alternate profiles on both research states/routes/seeds, real browser/Android testing, live Phase 1 acceptance and deployment verification remain outstanding. Move to interface overhaul after sufficient integrated evidence; do not let test matrix completeness become an indefinite blocker for UI work.

No playable source or version changed in this step.
