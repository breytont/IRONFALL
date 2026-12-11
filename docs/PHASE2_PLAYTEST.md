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


## Armored-threat paired comparisons — v0.11.102

The wheeled-steering and cleanup changes are present in this baseline. Added an opt-in `armored` pilot to `tests/phase2-campaign.cjs`. Tactical and legacy remain available; the existing matrix still compares legacy/tactical. The new policy uses the same stock purchase priorities, refit scoring, repair policy, objective rules and random seed setup as tactical. It changes movement only: visible armored threat envelopes, range-aware standoff and retreat, relative-motion closest approach against incoming projectiles (including blast radius), and extra dash opportunities when a sampled path is clear. Existing strike escape behavior is retained. Closest-approach assertions cover crossing, receding and stationary relative trajectories. It remains a heuristic: projectile prediction assumes straight-line motion, path samples are not a continuous clearance guarantee, and its wider target/drop knowledge and precise reaction timing differ from humans.

Reproduce the first pair:

```sh
node tests/phase2-campaign.cjs scout fresh 1 tactical standard 12 standard
node tests/phase2-campaign.cjs scout fresh 1 armored standard 12 standard
```

Additional `--slice 1 armored 12 standard` support uses the existing native subprocess wrapper (not independently exercised here). Raw compact wave/refit results, exact game and pilot blob IDs, seeds and configurations: [phase2-armored-paired-v0.11.102.json](../tests/results/phase2-armored-paired-v0.11.102.json).

| Chassis | Research | Seed | Route | Tactical cleared | Armored cleared | Shared-wave armored damage (tactical → armored) |
| --- | --- | ---: | --- | ---: | ---: | ---: |
| Wraith | Fresh | 1 | Standard | 5 | 8 | 207 → 48 |
| Vanguard | Fresh | 42 | Hazard | 4 | 7 | 264 → 0 |
| Bastion | Max | 1 | Hazard | 7 | 8 | 801 → 410 |
| Kodiak | Max | 42 | Standard | 7 | 7 | 701 → 390 |
| Longbow | Fresh | 1 | Standard | 5 | 8 | 320 → 87 |

Five configuration pairs, 76 attempted wave records and 66 reconciled refits; all runs ended normally in defeat, no timeouts. Repeated the same ten configurations to save results; cleared-wave outcomes matched the initial runs (not additional independent samples). The actual fixed-step first inline game script executed in the mocked runtime with injected file/CLI shims. CLI/harness compilation and embedded closest-approach checks passed. No native Node subprocess, live browser, Android device or Pages deployment test was performed.

Mean cleared waves rose from 5.6 to 7.6. Four configurations improved, one tied; none won. Observed positive HP loss attributed to tank/mech/boss over shared wave-number prefixes fell from approximately 2,293 to 935 (59% lower). The comparison includes the earlier pilot's fatal wave in each pair and is not normalized by encounter duration, enemy composition, mitigation or health; emergency restart can mask damage. Different movement changes RNG consumption, objective outcomes, salvage and subsequent loadouts, so this is a descriptive comparison of bundled policies, not an isolated causal estimate of armor or dash effectiveness. Total repair spend fell from 811 to 647 across unequal run lengths. Armored pilot fatal waves were 8/9/9/8/9 (two wave 8, three wave 9). Their peak concurrent living armor counts on fatal waves ranged 10–16; this is a diagnostic pressure signal, not a recommended spawn cap.

End-of-run salvage again cannot be assumed spendable: final refit balances in these ten runs ranged 8–157, versus 292–2007 at defeat. The latest pilot still loses at the sector 2/3 transition; preserve difficulty until human reports establish whether waves 8–9 are unfair or need clearer counterplay. Do not tune global armor, enemy HP or damage on these results. The current v0.11.102 steering and cleanup fixes still require live acceptance.

**Next atomic task:** review the wave 8–9 spawn/weapon counterplay and refit economics, including the five-offer chassis loop in the pilot (a test policy ceiling, not a game cap), affordability, escalating costs, objective-earned specialization choices and usable build paths. Compare spending policies independently where practical and keep unlimited component ranks. Then proceed to the Phase 2 command-deck interface overhaul; the full crossed matrix and actual device checks remain open but should not stall UI work indefinitely. No playable code, artwork, saves, version or balance constants changed in this checkpoint.


## Refit economy and late-wave counterplay — v0.11.102

Source audit: each refit includes one free weapon component (shared across mounts); further component prices escalate by rank, wave and paid installations. Chassis purchases have separate escalating prices and no rank/installation ceiling. Repairs restore up to 35 hull for 25 scrap before research discount; repairs can be repeated. Rerolls share a two-per-refit allowance. Experimental specializations are optional sidegrades costing one objective credit, not scrap, and have one slot per weapon. Route rewards are granted on departure, after refit purchases. Preserve these rules.

Added optional final CLI argument `baseline|value` for individual, slice and matrix runs (default baseline). The value policy uses the same armored movement, repair behavior, one-stock-purchase-per-refit and stock priority as baseline. It takes the free weapon installation first, then compares all affordable displayed chassis and weapon component offers by estimated marginal benefit per scrap; it continues until none are affordable, with a runaway-test assertion rather than the baseline's five-chassis-purchase limit. Projected weapon utility uses actual damage, cycle, penetration and armor mitigation functions plus approximate range, spread, burst, critical, crossfire, blast and pierce weights; chassis utility includes effective hull under weighted attack types, reactor, movement and pickup. The weights are diagnostic assumptions, not a balance spec. It evaluates both specialization alternatives across mounts, spending a credit only when its approximate utility improves. It does not buy auxiliaries, reroll, sell mounts, or model all accuracy, tracking, stagger, area and target-selection interactions; it is not an optimal agent. Both scrap and credit ledgers assert reconciliation; value asserts no affordable component remains before route reward. No playable changes.

```sh
node tests/phase2-campaign.cjs scout fresh 1 armored standard 12 standard baseline
node tests/phase2-campaign.cjs scout fresh 1 armored standard 12 standard value
node tests/phase2-campaign.cjs --slice 1 armored 12 standard value
```

Raw data: [phase2-refit-value-v0.11.102.json](../tests/results/phase2-refit-value-v0.11.102.json) includes exact game/pilot blob IDs, compact wave and purchase summaries, prices, scores and credits. Sixteen full-operation attempts (eight matched configurations), 164 wave records and 148 reconciled refits. All attempts ended normally; no timeout. Actual first inline game script executed at 60 Hz with injected file/CLI and browser mocks. Native Node subprocess orchestration, actual browser/mobile input and FPS, and Pages not verified.

| Chassis | Research | Seed | Route | Baseline cleared | Value cleared |
| --- | --- | ---: | --- | ---: | ---: |
| Wraith | Fresh | 1 | Standard | 8 | 11 |
| Vanguard | Fresh | 42 | Hazard | 7 | 12 |
| Bastion | Max | 1 | Hazard | 8 | 12 |
| Kodiak | Max | 42 | Standard | 7 | 12 |
| Longbow | Fresh | 1 | Standard | 8 | 12 |
| Wraith | Fresh | 42 | Hazard | 8 | 12 |
| Bastion | Max | 42 | Standard | 11 | 12 |
| Vanguard | Fresh | 1 | Standard | 7 | 7 |

Baseline reproduced the previous five armored-policy outcomes. Mean cleared waves 8.0 → 11.25; victories 0/8 → 6/8; seven improved, one tied. Three additional configurations were selected after the initial five, not a preregistered held-out evaluation. All configurations use standard stock priority. This is a bundled policy comparison with RNG-divergent encounters, different offers and builds, not proof that one attribute causes victory or a prediction of player win rate.

Baseline purchased 306 chassis and 208 weapon components across 64 refits; value purchased 529 and 249 across 84 refits (4.78 → 6.30 chassis, 3.25 → 2.96 weapon components per refit). The baseline's fixed ordering bought only armor, hull and engine; value bought 211.5 reactor units, 209 hull, 149.5 engine, 136 armor and 93 pickup units in aggregate across unequal run lengths. Maximum chassis installations per refit rose from five (pilot-only ceiling) to 13. Total repair spend fell 1271 → 952 despite longer survival. Final refit scrap ranges 20–207 vs 0–107 including route rewards; spending after the departure reward is not possible. The value policy used only six specializations versus 24 for baseline, leaving 3–5 credits at final refit in each value run. This is an explicit reason to improve sidegrade comparison UI, not evidence that specializations are weak: the utility proxy excludes several benefits and the choice is confounded with component allocation.

Wave 8 peak living armor was 5–17 baseline vs 5–9 value; wave 9 was 9–17 for the five baseline runs that reached it vs 6–8 for seven value runs. Faster clearing is consistent with preventing armored accumulation, though realized spawn/combat histories diverge. In the additional fresh Vanguard standard configuration both policies died on wave 8; Wraith seed 1 value died at wave 12. Fully researched Bastion finished with 801 and 811 hull in two value runs; monitor possible late-game snowball and research/chassis interaction, not a confirmed balance defect. Do not lower difficulty globally, restore caps or raise costs based on this small mock sample.

**Decision:** existing game economy supports viable 12-wave builds. Do not change playable costs, damage, armor or upgrade mechanics now. Prioritize the command-deck UI as the next atomic task: surface the shared free install, current escalating costs, actual marginal effects (especially global reactor vs per-mount damage), next encounter/sector context, visible repair and credit state, sidegrade before/after comparisons, and clear affordability. Preserve guarded transactions, unlimited ranks, shared rerolls, route decisions, existing research and saves. Human playtest evidence, full matrix, native subprocess and device acceptance remain open; revisit tuning after the UI makes existing decisions easier to discover. No version bump.


## v0.11.109 — Additional crossed configurations

Five additional independent armored movement / value spending simulations, standard loadout, full 12-wave limit; actual game simulation with mock browser and injected file/CLI shims. All reconciled ledgers and ended normally, no timeouts. No gameplay constants changed.

| Chassis | Research | Seed | Route | Cleared | Outcome | Final HP | Final scrap |
|---|---|---:|---|---:|---|---:|---:|
| Wraith | Max | 42 | Standard | 12 | Victory | 248 | 3730 |
| Vanguard | Max | 1 | Hazard | 12 | Victory | 500 | 3734 |
| Bastion | Fresh | 42 | Hazard | 7 | Defeat, wave 8 | 0 | 1629 |
| Kodiak | Fresh | 1 | Standard | 7 | Defeat, wave 8 | 0 | 356 |
| Longbow | Max | 42 | Hazard | 12 | Victory | 397 | 3836 |

52 wave rows and 47 refit ledgers; mean cleared 10.0. Fatal-wave damage was boss-dominated for Bastion (248 HP from boss), mech-dominated for Kodiak (470 HP). These samples confound chassis, research and route; not a win-rate or causal balance estimate. Final scrap includes wave-earned rewards unavailable for refit, not proof of excess resources at purchase time. Repeatable 40-case crossed matrix workflow uses current strongest tested pilot policy (armored/value), retaining all five chassis, both research states, both seeds, both routes, and raw JSON reports. Earlier legacy/tactical comparison matrix and human/device tests remain open. No visual/readability or hardware FPS claims.


## Native Node matrix audit — 2026-12-11

**2026-12-11 native campaign CI audit:** [Run 48803663549](https://github.com/breytont/IRONFALL/actions/runs/48803663549) tested v0.11.108 (PR #133). Eight of ten 20-case slices emitted valid summaries: 160 configurations, 1,407 wave rows, 1,247 reconciled refits, 45 victories, no timeouts in those validated slices. Seed 1 armored/value standard and antiarmor slices threw `operation must finish` with null outcome; their 40 configurations are not accepted as validated. The default shell lacked pipefail and `| tee` masked the nonzero exit. Root cause of nonterminal outcomes is not yet established. PR #133 also conflicts with the newer main workflow. Consolidate both workflows on v0.11.109, retain all 200 cases and projectile regression, propagate summary failures, and emit configuration/last-wave diagnostics before rejecting incomplete runs. Synthetic checks for valid, unfinished and duplicate slices passed; local Bash reproduced the masked exit. No gameplay or economy changes. Re-run native matrix; inspect incomplete cases (pilot timeout versus simulation/cleanup defect) before marking complete. Live Android/human/Pages acceptance remains open. Next major gameplay implementation remains Phase 3 explosive tank shells.

| Seed | Pilot / spending | Stock priority | Valid cases | Wave rows | Refits | Victories | Mean cleared |
|---:|---|---|---:|---:|---:|---:|---:|
|1|Legacy / baseline|Standard|20|140|120|0|6.00|
|42|Legacy / baseline|Standard|20|143|123|0|6.15|
|1|Tactical / baseline|Standard|20|132|112|0|5.60|
|42|Tactical / baseline|Standard|20|134|114|0|5.70|
|1|Armored / value|Standard|Not accepted|—|—|—|—|
|42|Armored / value|Standard|20|229|209|17|11.30|
|1|Armored / value|Antiarmor|Not accepted|—|—|—|—|
|42|Armored / value|Antiarmor|20|224|204|13|10.85|
|1|Armored / value|Area|20|200|180|5|9.25|
|42|Armored / value|Area|20|205|185|10|9.75|

These are descriptive policy results, not player win rates or independent weapon comparisons. Missing slices prevent a balanced full-matrix comparison. Raw artifacts are attached to the linked run; retention is 30 days. No additional game version bump.
