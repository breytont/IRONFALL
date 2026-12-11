# IRONFALL — Development roadmap

**Adopted:** 2026-12-10, following owner review of the playtest assessment and additional vehicle/UI feedback.  
**Status:** Active planning reference. Phase 1 in progress; see individual task status.  
**Baseline:** assessment of v0.11.94; v0.11.95 cleanup tracker subsequently landed on main. See [HANDOFF](HANDOFF.md) for the actual current build.  
**References:** [GDD](GDD.md) · [TDD](TDD.md) · [Handoff](HANDOFF.md) · [Art guide](ART_GUIDE.md) · [Changelog](../CHANGELOG.md).

## Direction and constraints

IRONFALL is an advanced playable pre-alpha prototype. Prioritize reliability, integrated balance, differentiated combat and meaningful campaign decisions before adding large amounts of content. Preserve the accessible military mech power fantasy, accepted artwork, existing firing arcs, research saves, browser/Android support, unlimited weapon/chassis component ranks, and the current suspension of active class abilities unless the owner approves changes. Diminishing returns and increasing costs are valid balance tools; do not restore arbitrary upgrade caps. Milestone versions are targets, not release promises. The owner approved the roadmap direction, not every proposed numerical value, feature variant or design solution. Keep major design changes reviewable.

## Assessment baseline and evidence

The 2026-12-10 assessment ran eight actual fixed-step combat simulations with mocked DOM/canvas/audio, same initial seed and diverse refit policy (not human or live browser playtests). Fresh Wraith/Vanguard/Bastion/Kodiak/Longbow cleared 4/4/5/7/7 waves; fully researched Wraith/Bastion/Longbow cleared 7/7/8. No run completed 12 waves. Optional objectives frequently expired under the combat-focused pilot; some runs ended with unspent scrap. The economy suite passed 22,255 assertions across 480 modeled scenarios; theoretical tank DPS grew approximately 5–15.1x from fresh starting weapons, not observed battlefield damage. Hostile tracking regression passed all 12 roles on v0.11.94; v0.11.95 subsequently changed the cue to a cleanup-only tracker. Do not treat the old tracking test as validating the new policy. Main source was roughly 2.26 MB with historical overrides and embedded art. Real desktop/Android visual and audio tests, hardware FPS, multiple human pilots and Pages publication were not independently verified.

Confirmed source defect: leader-death routs assign an 8–12 s timer; specialAI removes the enemy when it expires OR it reaches a boundary. Owner observations: retreating enemies disappear inside the map; tanks cluster/overlap and turn the hull rather than the turret (audit other vehicles); tank shells lack explosive impact behavior; enemy vehicle weapons feel too similar; experimental upgrades are hard to discover and separated menu screens feel unintuitive. Treat the latter as real player feedback, with root causes to be verified against the current source before changing code. The assessment also found inconsistent version identifiers (hangar, HTML title, operation report, README).

## Phase 1 — Reliability and discoverability (v0.11.x) — IN PROGRESS

- [ ] P1.1 **Enemy lifecycle and retreat:** distinguish permanent morale rout from tactical withdrawal. Route to a reachable exit, avoid obstacles, remain targetable while inside, and remove only on physically leaving the map. No timer/distance/visibility despawn. Handle blocked exits and replan without wave softlocks; log routed separately from killed; do not award kill salvage for successful escape. Audit ingress, rendering/collision boundaries, wave-clear conditions, pending strikes and projectiles.
  - v0.11.96 partial implementation: Permanent morale routs follow collision-checked boundary/road paths with bounded lattice fallback and finer retries. Units remain living and targetable until their full collision radius clears the map. Successful escapes count separately in results and operation reports; no kill, wreck or salvage is generated. Tactical withdrawals retain existing behavior. Pending strikes/projectiles still gate wave clearance. Coastal routs avoid the seaward edge. Fully sealed terrain remains a limitation: units retry and remain targetable rather than vanish; regression confirms player destruction can reopen paths. No combat balance changes. Source-isolated 15661 assertions, two inline scripts compile, 138 long embedded payloads unchanged. Real browser, Android performance and Pages publication unverified. Keep P1.1 unchecked pending sealed-pocket/live validation; proceed to P1.2 while awaiting owner playtest.
- [ ] P1.2 **Vehicle movement and separation:** reproduce owner-reported tank clustering. Audit vehicle footprint/collision and movement broadphase; make tanks, carriers and recon vehicles maintain spacing and avoid persistent overlap, including same-direction columns, converging packets, stationary firing lines, chokepoints and map edges. Preserve formations; use bounded local routing rather than brute-force pair checks. Test at high density and varied frame rates.
- [ ] P1.3 **Independent vehicle hull/turret:** verify body heading, turret aim, visual transforms, fire arcs and muzzle geometry. Tank hull follows movement or deliberately faces a threat with frontal armor; turret tracks independently while stationary, reversing or moving. Shots originate at the displayed barrel; no hull snapping to target just to fire. Audit light vehicles, APCs, turrets and other applicable assemblies; preserve fixed-mount weapon constraints where intended.
- [ ] P1.4 **Cleanup and objective reliability:** validate v0.11.95 cleanup-only indicator with turrets, mortars and previously seen stragglers, ingress, retreat, visibility and objective marker overlap. Audit optional objective lifecycle, rewards and wave completion, including pending enemies and attacks. Preserve cleanup-not-radar intent.
- [ ] P1.5 **Experimental/specialization discoverability:** make objective-earned experimental weapon specialization credits conspicuous in the primary refit workflow. Present availability beside the relevant weapon, with a visible count and eligible action; make locked/unearned state explain how to earn credits. No hidden required tab, no forced purchase, no loss of currency or choice; verify across mobile and desktop. This is an early targeted UX fix, not a redesign of rewards.
- [ ] P1.6 **Testing and version identity:** single authoritative version for hangar, page title, diagnostics, operation reports and README/release notes; add deterministic seeds, scenarios and developer-only sandbox controls for wave, chassis, loadout, research, enemy formation and objective. Keep sandbox separate from normal saves, rewards and campaign progression. Add regression tests for P1.1–P1.5.

**Gate:** routed units exit rather than vanish or softlock; tank separation and aiming validated in live scenes as well as source tests; discoverable specialization path; current build identifiers agree. Explicitly document any blocked device or deployment tests.

## Phase 2 — Integrated balance and interface redesign (v0.11.x)

- [ ] Run fresh and researched operations across all five chassis, multiple seeds and routes, all 12 waves, multiple loadouts, and at least one real human desktop and mobile playtest where available. Improve automated pilot pathfinding, spending, objective pursuit and avoidance first; compare policies, not just one seed. Capture per-wave kills/routs, hull loss, threat source, salvage collected/unspent, repairs, offers, objective completion, clear time, and frame timings on devices. Investigate waves 5–8; do not reduce difficulty merely because a bot fails.
- [ ] Evaluate starter roles, repair costs, escalating paid installations/rerolls, objective credits, research and chassis power interaction; retain unlimited upgrade ranks. Tune combat and economy from observed results, including weapon accuracy/penetration and specialization tradeoffs.
- [ ] **Refit and hangar UX overhaul:** replace disconnected screen navigation with a coherent command deck. Keep mounted weapons, chassis condition, salvage, objective-earned credits, available upgrades and repair/continue actions discoverable at a glance. Prefer contextual drill-down or inline expandable details over mandatory isolated screens; preserve comparison and advanced options. Make next action and affordability clear; explicit confirmation only where destructive or consequential. Review hangar chassis/deployment selection, research and route flow, pause and HUD, operation report, back behavior and portrait/landscape layouts. Preserve accessibility and touch targets; avoid unnecessary scrolling or covering combat.
- [ ] Usability test: can a new player find and spend an earned experimental/specialization credit without instruction? Can they compare upgrades, repair, buy/equip and deploy without hunting tabs? Test small phone landscape and portrait, desktop, keyboard/touch, long labels, low/high scrap and credit/no-credit states. No resource deduction or selection loss on view changes. Validate actual browser where possible, not merely DOM mocks.

**Gate:** balance report with comparable samples and known limits; meaningful choices without needless friction; important actions found without guidance; no save, refit or input regressions.

## Phase 3 — Combat and enemy identity (v0.12)

- [ ] **Enemy vehicle weapon foundations:** implement readable explosive tank cannon shells with barrel-aligned launch, projectile travel, impact against terrain/props/player, appropriate explosion/AoE, sound and visual warning. Avoid double direct+splash damage unless intentionally balanced; audit friendly fire rules, collision, lifetime, projectile survival after source death and simultaneous attacks. Use bounded effects and mobile-friendly budgets. Tune telegraphs/radius/cadence against player movement and armor.
- [ ] **Weapon diversity by vehicle role:** candidate configurations (not locked stats): recon MG/autocannon; APC MG/autocannon or missile; tank explosive cannon and possible coaxial MG; heavy tank anti-armor variant; VTOL rocket pods/rotary cannon/missile; enemy mech mixed loadouts; boss heavy cannons and missile batteries. Reuse suitable assets and projectile logic; prefer visibly different tactics, cadence, accuracy, range, damage and counters rather than cosmetic reskins. Avoid every vehicle receiving every weapon; preserve recognizability and fair warnings.
- [ ] Improve infantry morale, suppression, cover, regrouping and leader disruption; distinguish permanent routs and bounded tactical disengagement.
- [ ] Make armor facing and flanking valuable; refine combined-arms coordination, armored standoff and defensive positioning; hostile mech archetypes (pursuit, range, support).
- [ ] Boss attack patterns, stage changes, possible destructible components and meaningful support; avoid mere HP inflation. Improve battlefield destruction interactions.
- [ ] Chassis identity via inherent mechanical traits (Wraith mobility/evasion, Vanguard versatility, Longbow range/precision, Kodiak close-range/destruction, Bastion protection/sustained heavy fire). No new active class buttons without owner direction.

**Gate:** vehicle weapons have distinct readable threats and counters; movement, turret and projectile origin remain correct; threat mix gives tactical choices; review boss and chassis changes in live combat.

## Phase 4 — Campaign and missions (v0.13)

- [ ] Expand optional objectives and tactical rewards: radar intelligence/communications disruption, supply gear/repair, depot affecting future reinforcements, extraction defense, military wreckage/research, friendly installation support. Candidate effects only; preserve existing objectives until a replacement is validated.
- [ ] Distinct environment tactics: urban cover/ambush, desert range, industrial chokepoints and hazards, forest concealment, coastal approaches, fortified layered defense.
- [ ] Meaningful branching routes with previewable risks/rewards, alternative mission conditions, deployment/extraction sequences and pacing. Avoid turning the roguelite into a scripted campaign.

## Phase 5 — Equipment and builds (v0.14)

- [ ] Expand weapon families only to fill actual role gaps; more meaningful specializations and complementary stats. High-rate crit/disruption builds vs precision/penetration builds should play differently at similar modeled DPS.
- [ ] Reassess auxiliary equipment and chassis-oriented builds; retain unlimited component ranks and price/diminishing-return balance. Validate actual damage, targeting, range, synergy, and UI descriptions.

## Phase 6 — Persistent progression and replayability (v0.15)

- [ ] Expand research and unlock challenges without trivializing fresh runs; maintain save compatibility.
- [ ] Operation history and meaningful statistics; difficulty modifiers, optional endless mode and incentives for different chassis. Prototype progression before locking reward economy.

## Phase 7 — Presentation and immersion (v0.16)

- [ ] Original adaptive industrial score variety, actual listening/mixing, distinct vehicle and cannon cues, impacts/destruction, terrain/lighting/weather, final HUD/menu polish and military sci-fi identity. Maintain art production/approval process, use original or properly licensed assets, no paid audio.

## Phase 8 — Optimization and feature-rich alpha (v0.17–0.20)

- [ ] Gradually extract logical combat, AI, world, weapons, objective/campaign, rendering, audio and UI/save modules from historical overrides; preserve behavior, approved assets and static browser deployment. Do not defer necessary bug fixes or profiling until this phase; no disruptive rewrite.
- [ ] Profile dense combat on actual Android and desktop (frame time distributions, simulation backlog, effects, memory, input latency, load times); protect collision/gameplay before reducing cosmetic effects.
- [ ] Save integrity/compatibility, full campaign regression, first-time onboarding, independent external playtesting, visual/audio/UX accessibility, release and deployment verification.

**Alpha gate:** all critical reliability issues closed, integrated campaign tested with diverse human and automated runs, acceptable mobile/desktop performance demonstrated on named devices, no known save corruption or wave softlock, and feedback triaged. No completion percentage or release date implied.

## Working agreement for future sessions

Read AGENTS, HANDOFF and this roadmap before starting. The first unchecked task in the active phase is the default next atomic task, unless the owner directs otherwise or a documented dependency requires a different order. Keep changes small, scoped, tested and traceable through PRs; update this checklist only when work is implemented and relevant validation is recorded (partial work remains unchecked with a note). Update HANDOFF with next task, version/commit, approvals and blockers. Keep GDD/TDD aligned with durable implemented decisions, not speculative ideas. Maintain the public build and verify deployment separately from merge. Do not claim browser, audio or hardware testing from mocked simulations.

**Next atomic task:** P1.2 vehicle spacing, then P1.3 independent turret behavior, P1.4 cleanup/objectives, P1.5 discoverability, P1.6 test/version infrastructure; P1.1 live/edge-case validation remains open. Integrated balance follows. Owner feedback can reorder this list.
