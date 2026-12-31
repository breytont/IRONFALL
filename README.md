# IRONFALL

Top-down military sci-fi mech roguelite. In Continuous Operations, collect scrap, choose field upgrades and carry your build through three deployments across six possible battlefields.

**v0.11.184** · [Continuous Operations](https://breytont.github.io/IRONFALL/) · [Commander Drills](https://breytont.github.io/IRONFALL/?mode=continuous&preview=commanders&rev=184) · [Asset Lab](https://breytont.github.io/IRONFALL/?inspect=assets&v=0.11.184) · [Scale comparison](https://breytont.github.io/IRONFALL/?inspect=scale&v=0.11.184)

Open **Settings** or pause an operation and expand **Display & accessibility**. Preview Standard, Large or Extra large HUD text, switch to high contrast, and set camera shake. Motion follows the device by default. Reduce motion turns off shake and decorative interface animation while retaining attack warnings and grade indicators. Returning to normal motion restores the selected shake level.

These settings stay in this browser separately from Operations progress. Account reset and imported profiles leave them unchanged. If storage is blocked, changes last for the tab.

[Preview all five grades](https://breytont.github.io/IRONFALL/?mode=continuous&preview=rewards&rev=184) with Replay and Next grade. B2 requisition cards show equipment category, actual gear and highlighted stat changes. The highest offer sets the reveal. Selection stays immediate. Reduced motion keeps the grade colors and insignia.

Radio warnings count down to reinforcement dispatch. Inbound and contact remain distinct. Commander attacks take priority in the same slot. Toasts distinguish supplies, installations and warnings. Reward odds, combat timing and audio are unchanged.

Research branches now show rank segments, installation state, costs and shortfalls. Review purchases before spending. The B2 console frame continues into settings, purchase review, tactical pause and debrief. Combat shows hull integrity, dash availability, scrap and objective progress without an outer frame. Progression rules are unchanged.

The B2 hangar pairs a chassis portrait with the live top-down first mount. Select a starter to update the fitted sprite and weapon stats. Open the passive names for dash and trait details. Use Mission briefing & earnings for objective timing and the core ledger. Both deployment routes, research, recovery and drills remain available.

Settings > Save recovery > Reset account offers a separate confirmation. Export JSON first to keep a copy. Reset clears Operations cores, paid chassis, research and reward history, replaces the local backup and disables further Classic unlock imports. Settings and the retired Classic archive stay intact.

[Compare R13 interface studies](https://breytont.github.io/IRONFALL/concepts.html) using sample data. Select a direction and chassis to compare hangars and static combat HUDs. The playable hangar uses the B2 design.

Open the hangar in your usual browser to migrate Operations cores, chassis and research automatically. Previously purchased Classic Kodiak and Longbow access carries over. Classic cores and perks stay in their original save.

Use **Settings > Save recovery** to export an Operations JSON file before changing browsers or clearing site data. Both local copies live in the same browser. For an empty, missing or damaged profile, review a backup and confirm to restore it. Balances never stack. If storage fails, retry before closing the tab. Backups exclude live runs and settings.

The debrief separates sector earnings, total run earnings and the current core balance. Objective, commander, extraction and full-clear credits are summed from actual awards. Expand the sector record for times, kills, commander outcomes and the final loadout.

Between sectors, choose the next route or inspect the read-only upgrade list. Once the run ends, review and confirm the next tier in any branch or unlock a chassis directly from the debrief. The list shows prices and missing cores. Spending changes the balance without changing earned totals. Purchases apply on the next deployment. Drills remain reward-free.

Combat research is available in the deployment hangar. Each branch costs 1, 3 and 6 cores in order. All 12 upgrades cost 40 cores total, separate from chassis purchases but using the same balance. Purchases are permanent in this browser and apply to every chassis from the next deployment. Commander drills stay stock.

| Branch | 1 core | 3 cores | 6 cores |
| --- | --- | --- | --- |
| Protection | +15 hull | +5 armor | 10% less incoming damage |
| Fire control | +6% base weapon damage | +8 penetration points | 8% faster cycling |
| Mobility | +5% base speed | 10% shorter dash recharge | 0.25s damage immunity on landing |
| Field support | +35 pickup range | One extra reroll per operation | Refits restore 18% of maximum hull instead of 13% |

The campaign increases incoming damage by 15% and regular enemy hull by 10% at every research level. Commander hull, field rarity and core awards are unchanged.

[Research test results](docs/RESEARCH_BALANCE.md)

All six commanders now approach from beyond the map perimeter in operations and commander drills. They follow a road entrance before their attacks activate. Normal mobile reinforcements use perimeter routes. APC passengers still dismount from the rear ramp. No chassis stats changed.

[Chassis comparison and test method](docs/CHASSIS_BASELINE.md)

Continuous Operations is the only campaign. The main URL opens the deployment hangar, and old Operations links lead to the same game. Settings includes sound, camera shake, graphics and developer tools. The first gun uses the same arm position and hull layering as combat. Previous chassis unlocks remain valid.

Longbow's Rangefinder increases weapon damage linearly beyond 180 units from the firing position, up to +30% at 390. A neutral Break Contact dash retreats opposite the torso. On landing, Target Designator marks the visible enemy with the most current HP inside weapon range for three seconds. A purple reticle shows the lock. Hits on the mark gain 30 percentage points of penetration, capped at 100%.

Auto weapons with at least 400 range favor the mark within their firing arcs. Specialized missile seekers retain their target classes. Manual aim stays under pilot control. Pair a guided missile with a machine gun to screen close threats, or combine a heavy railgun with Inertial Loader and a spare charge for repeated attacks from range.

Kodiak's Breach Charge deals 90 to 180 raw damage with 60% armor penetration as it accelerates. Impact Ram strikes each ground vehicle, mech or turret once per charge. Aircraft and commanders are excluded. Orange chevrons show acceleration.

Close Assault reduces incoming damage by 30% for two seconds after a ram, infantry crush or weapon kill within 180 units. Further triggers refresh the orange ring without stacking. Pair rockets and a machine gun with Salvage Dynamo to fight through crowds. Pair a railgun and autocannon with Inertial Loader and a reserve charge to finish armor and disengage.

Bastion deploys after 0.75 seconds stationary. Blue brackets and a progress bar show setup. Siege Anchors retain their separate one-second delay. Siege Feed advances weapon cooldowns 20% faster. Active Protection intercepts one direct explosive projectile every five seconds. A full blue bar means ready. Small arms, splash, artillery and air strikes bypass interception.

Armored Thrust powers both systems during its one-second landing guard. Hold position to stay deployed and engage Siege Anchors if installed. Moving after guard releases both systems. Changing position never resets the interceptor timer. Inertial Loader and extra dash charges help establish new firing lanes.

Vanguard uses Line Drive to reposition and bring several weapons to bear. Assault Window starts on landing and gives 25% more weapon range and double torso turn speed for two seconds. Dash again to refresh it. Gold arcs show the time remaining.

Fire Relay unlocks its value with a second weapon. A hit advances every other reloading mount by 20% of its own full firing cycle. Each source can trigger once every 1.5 seconds, at most once per volley. Gold bars flash on receiving mounts. A machine gun clearing infantry can cycle a railgun firing at armor. Coordinated Fire still rewards concentrating hits on one target.

Inertial Loader advances cooldowns at launch. Siege Anchors can engage during the second half of the window if you stop on landing. Extra charges and cooling support more frequent changes of position.

Wraith starts with 110 hull, zero armor and steerable Vector Jets. Recon Sweep tags active enemies within 300 units at both ends of a dash. Green brackets identify targets taking 20% more weapon damage for three seconds. Another scan refreshes the duration. Slipstream increases pickup range by 60% while moving after a 0.6s buildup or immediately on dash, lingering for 1.5s after stopping.

Choose any of the six stock weapons on any unlocked Operations chassis at no cost. Each mech defaults to its signature weapon and remembers its selection until page reload. One level-one weapon occupies the first mount. Conversions remain run rewards. Commander drills keep their fixed loadout.

Dash with Space or the touch button. Wraith can steer (3.5s recharge). Longbow backsteps opposite its torso when no movement is held (4s). Vanguard travels at constant speed (4.5s). Kodiak accelerates in a committed line (5s). Amber brackets show the projected endpoint on clear ground. Bastion makes a short burst followed by one second of 40% damage reduction (6s).

At levels 5, 9, 13 and every fourth level thereafter, the initial draft offers eligible dash systems. Reserve Capacitor adds a ready dash up to three total. Thruster Cooling cuts recharge by 15–35% once per run. Charges regenerate in sequence. Salvage Dynamo accelerates the queue and Inertial Loader triggers once per successful dash.

Continuous Operations banks 1 core for the objective, 2 for the commander, 1 for extraction and another 3 for completing the campaign. A full clear pays 15. Death keeps earned cores. Kills, time and drills pay none.

Wraith, Vanguard and Bastion are available immediately. Kodiak costs 4 Operations cores and Longbow costs 6. An existing Classic unlock grants access to that chassis. Classic balances and combat perks stay separate. Select a locked mech to review the price, then confirm the permanent unlock in this browser.

At levels 4, 8, 12 and every fourth level thereafter, the first draw offers one uninstalled chassis system while any remain. You can combine all three on any chassis. Inertial Loader cuts remaining weapon cooldowns when dashing. Salvage Dynamo restores dash cooldown as scrap comes in. Siege Anchors trade mobility for damage reduction after a second at rest. Installed systems last through extraction and reset on a new run.

At levels 3, 7 and 11, compare two conversions for the first eligible mount or take a chassis upgrade. Reroll to return to ordinary offers. A conversion lasts for the run and locks that mount’s other path. Coordinated Fire replaces the Crossfire label. A cyan ring marks bonus damage when another weapon hit that enemy last within 1.25 seconds.

Watch the radio warning for incoming formations. Pause to see their entry roads on the tactical map. Later sectors change event order and bring different reinforcements. Continuous Operations and solo drills leave classic research saves untouched.

See the [active roadmap](docs/ROADMAP.md) and [changelog](CHANGELOG.md) for current work.

## Earlier updates

v0.11.146 adds a Local contact trial to the Enemy Proving Ground. One rifleman can see past the east bunker. The others receive his last sighting at different times, move to separate positions, and need a clear shot of their own. Break sight behind the west bunker and watch the tracking and searching counts. [Play the four-rifleman Weaponless trial](https://breytont.github.io/IRONFALL/index.html?rev=146-local-contact&sandbox=1&proving=1&enemy=localContact&count=4&chassis=assault&mode=weaponless).

Previous update: v0.11.145 replaces the Colossus damage markers with scorched twin rails, broken mounts, cracked rear armor and exposed reactor coils. Smoke and short spark bursts accompany the damage. The solo and escorted Proving Ground trials retain the same attacks, targeting, component health and charge timing. [Compare damage states](docs/art/colossus-preview-145.png).

Previous update: v0.11.141 adds a Proving Ground-only mixed standard/heavy mech encounter, cycling Assault, Juggernaut, Skirmisher, Siege, Hunter and Destroyer in alternating chassis order; selection defaults to at least six, with 1–24 still available. Owner accepted heavy mech art, movement and weapon configurations on 2026-12-16. No AI, damage, art, campaign or save changes. 5 inline scripts compile; 42 embedded image URIs unchanged; Mech loadout assertions: 195. Browser smoke matrix extended for both player modes and three viewport sizes; native browser/device feel, CI and Pages verification remain pending. Next: owner mixed-mech playtest (3.5g), then 3.6 bosses; advanced coordination deferred to 3.7.

Previous update: v0.11.134 introduces Proving Ground-only standard Assault (autocannon + three-round rocket burst), Skirmisher (staggered dual light autocannons), Hunter (precision cannon + bounded player-guided hostile missile), and mixed contacts. Two existing weapon sprites mount on opposite sides with shared render/fire transforms, independent cooldowns and recoil; LOS, arm arcs, projectile trails, explosive friendly fire and player countermeasures retained. Hunter/Skirmisher pilot range tendencies are adjusted without replacing the four profiles. Campaign stock mechs, boss, roster, art assets, chassis stats and saves unchanged; numeric tuning provisional. Next: owner weapon review, then 3.5d heavy mech artwork. Source-isolated loadout regression passed 85 assertions at 30/60/120 Hz; 2 inline scripts compile and 25 embedded image URIs unchanged. Native browser, Android visuals/performance, CI and Pages publication not yet verified.

Previous update: v0.11.126 reduces infantry crowding and close-contact vibration with collision-aware spacing, stable overlap recovery, and less twitchy commander following. Source-isolated navigation and tactics checks passed; browser/Android and Pages publication remain unverified. The preceding v0.11.125 added squad leader behavior and rifle/rocket squads to the Proving Ground. Next: infantry spacing owner review, then radio operators.

Previous update: v0.11.124 overhauls rocket infantry: immediate disengagement inside a provisional 145-unit danger band (larger for large player hulls, capped at 55% of range); stationary 1.25 s audible/pose windup with fixed unguided heading, abort on close pressure, and brief lateral relocation after launch. Owner requested removal of the projected attack line and addition of a rocket exhaust trail. All fallback and Asset Lab warning paths removed; existing bounded five-sample rocket exhaust reused without changing infantry rocket size, speed, range, damage, splash, penetration, reload or friendly-fire splash. Campaign composition, sprites and other enemy roles unchanged. Source-isolated tests passed with file/path shims; both inline scripts compile and embedded image payloads match. Browser/Android feel, native CI and Pages publication remain unverified. Next: rocket infantry owner review, then squad leaders.

Previous update: v0.11.123 starts the infantry pass with riflemen: stable advance/stand-off/flank engagement preferences, immediate evasive movement inside the existing danger radius even during cached flank decisions, a brief hold for an imminent clear shot, and forward aim gating. Riflemen fire two rounds about .22 s apart followed by a longer recovery; paired nominal mean interval and individual damage, penetration, range, projectile type, art and salvage are retained. Charge and mortar-screen movement paths remain unchanged; rifle firing cadence applies to all riflemen. No specialist, vehicle, campaign roster, or save changes. Owner accepted the heavy tank on 2026-12-13. Source-isolated infantry tactics and navigation regressions passed with file/path shims; both inline scripts compile and embedded image payloads match. Native CI, real browser/Android feel, performance and Pages publication not verified. Next: owner rifleman review, then rocket infantry.

Previous update: v0.11.122 adds a proving-ground-only heavy siege tank with distinct provisional overhead hull, turret, wide armored tracks, red faction accents and a thick muzzle-braked cannon; the standard tank is owner-approved and unchanged. Heavy: 420 wave-one hull, 58 base armor with stronger front and weaker rear multipliers, radius 34, speed 33, range 390, nominal 3.6 s reload, 38 damage, 64 blast radius, slower independent turret and tracked acceleration/braking. Holds firing positions, reverses under close pressure and shifts when sight is obstructed; fires only when nearly stopped. Heavy shells retain friendly fire and ballistic collision, with larger flash, recoil, stronger impact and additional low-frequency firing sound. Matching provisional wreck and crushed rendering preserve the footprint. Campaign integration deferred to wave composition. Source-isolated vehicle tactics 10,683 and tank shell/recon 82 assertions passed; two inline scripts compile and 40 existing image URIs unchanged. Actual browser rendering, physical Android, listening, Pages publication and owner visual approval pending. Next: heavy tank owner review, then infantry.

Previous update: v0.11.121 introduces three persistent standard-tank driving styles (maneuver/circle, position/hold, defensive reverse), assigned by unit ID. Independent turret tracking and existing explosive shells, friendly fire, damage, reload, art, roster and saves are unchanged. Tracked hull yaw follows movement orders only; holds retain heading, reverse preserves front when feasible, neutral turns bounded at 1.45 rad/s, acceleration/braking 70/120 units/s². Swept cover and armored spacing checks with brief local detours; blocked tanks may still need open space. Owner accepts APC v0.11.120 and requests no continuous hull pivot toward player. Standard tank owner review next, then heavy tank. Source-isolated tests with file/path/assert shims: vehicle tactics 7,737; turrets 7,131; tank shells 67; APC 51,501; recon 29,774; spacing 2,048,374 assertions. Both inline scripts compile; 40 embedded image URIs unchanged. Native CI, Pages, real browser/Android feel and performance not verified. Additional recoil polish deferred.

Previous update: v0.11.120 implements the approved APC overhaul in campaign and proving ground: 95 world-units/s² acceleration, 175 braking, 72–104 unit travel-dependent turn radius, 38% reverse speed and no lateral drift. Carriers approach a 340-unit delivery distance, brake to rest, then unload the existing five-person squad one at a time (.23 s ramp opening, .24 s nominal interval) only into checked local rear positions. Blocked ramps wait and reposition, never remotely spawn passengers. After unloading, carriers reposition and provide independently aimed fire support with existing weapons; at or below 40% max hull they commit to a collision-checked withdrawal, remain targetable until their full radius leaves a valid edge, and award no kill salvage on escape. Loaded carriers do not abandon passengers. Art, weapon stats, other enemy roles, campaign composition and saves unchanged. Tuning provisional. Source-isolated APC 51,501 and recon 29,774 assertions at 30/60/120 Hz, vehicle tactics 32 assertions passed with injected file shims; both inline scripts compile and 40 embedded image URIs match. Browser CI expanded, native CI/device/Pages and owner feel pending. Next: owner APC proving-ground review, then tanks.

Previous update: v0.11.118 adds a Warthog-inspired recon driving pass: signed longitudinal speed, 220 world-units/s² acceleration, 340 braking, 48–70 world-unit speed-dependent turning radius, forward sweeping combat turns instead of routine reverse, and brake-before-reverse recovery. Existing swept arc collision/spacing, turret traverse, three-round autocannon, stats, artwork, saves and campaign composition retained. No simulated lateral tire slip in this first pass. Source-isolated steering regression: 18,831 assertions at 30/60/120 Hz with injected file shim; inline scripts compile. Native CI, live feel, physical Android and Pages publication not yet verified. Next: owner recon Proving Ground review, then APCs.

**[Enemy Proving Ground](https://breytont.github.io/IRONFALL/proving-ground.html)** · v0.11.112 adds a separate Enemy Proving Ground using the existing isolated sandbox and combat engine. Select one of 12 existing enemy roles, 1–24 units, any chassis and Normal or Weaponless mode. The open desert arena has no props, campaign turrets, unrelated scheduled enemies or objectives; units spawn at spaced positions around the player using stock wave-one stats. APCs retain their normal infantry disembark behavior. Weaponless prevents player weapon shots but retains movement, dash, physical crushing and normal damage. Clearing the encounter ends it without refit, campaign advancement or rewards. Pause offers resume/reset/return; results offer retry/return. Setup is available through a separate URL and Developer tools. Campaign saves/rewards and legacy multi-wave sandbox remain isolated; no enemy weapon/AI, art or balance changes. Both inline scripts compile, 39 embedded image URIs unchanged, 419 source-isolated assertions passed with a file/URL shim. Native Node/Chromium CI and physical device testing pending.

Previous update: v0.11.111 restores enemy tank-shell friendly fire at owner direction: swept shells collide with active ground allies (excluding their own firing unit for direct collision), and full direct or distance-scaled 65% maximum splash damage uses normal enemy armor/death/salvage handling. No duplicate direct+splash; VTOLs and ingress are excluded. Existing hostile explosive friendly fire is retained; ordinary bullets are unchanged. Recon autocannons now fire three individually aimed light rounds at .14 s intervals with a recovery window preserving nominal damage per cycle, 510-unit/s travel and wider spread; APC support guns remain single-shot with 225 range, 420-unit/s travel and wider spread. Tank damage, blast radius, cadence, player weapons, saves and art unchanged. Values provisional; source-isolated Tank shells and recon: 67 assertions passed. Projectile trails: 216 timing/arc cases plus integration and rendering assertions passed. Both inline scripts compile and embedded images unchanged. Native CI, human combat balance, Android performance and Pages pending. Next: VTOL and hostile mech weapon differentiation, then combined-arms tuning.

Previous update: v0.11.110 introduces explosive enemy tank cannon shells using the existing barrel origin, cadence, 370 world-unit/s travel, 2.1 s lifetime, base direct-hit damage and penetration. A 46-unit blast applies at most one tank damage event to the player per impact: full existing direct hit or 65% maximum near-miss damage falling linearly to zero from the hull edge. Direct cover damage remains 70% of shell damage; nearby props take up to 45%, no friendly unit damage from the shell itself. Existing prop chain reactions may still damage units. Shells detonate on a swept player/prop hit or lifetime expiration inside the map, leave play at the boundary, survive the source's death and retain wave-clear gating. Existing medium projectile art, short amber tracer, muzzle flash and spatial heavy-shot/explosion sounds; no new art or unbounded trails. APS continues intercepting existing rocket attacks, not ballistic shells. Tank rate/damage/pen, other weapons, saves and research unchanged. Provisional blast tuning, source tests: 48 tank assertions (30/60/120 Hz), 216 projectile trail cases, both inline scripts compile, 39 embedded image URI strings unchanged. Source-isolated mock Wraith fresh/seed 1/standard/armored/value campaign reached wave 12 (11 cleared, no timeout); native campaign matrix, live visuals, listening, device performance and Pages not verified.

v0.11.108 redesigns pause and operation debrief: hull, scrap, credits, current wave, map, targeting and mounted equipment appear at a glance; controls and existing graphics controls collapse into details. Resume and confirmed end stay accessible. Debrief distinguishes manual termination from destruction, shows core rewards, kills, routed units, objective completions and elapsed time, with expandable combat/salvage and per-wave telemetry and original JSON export. Existing reward/save/state callbacks and report schema are unchanged. Pause / debrief: 112 assertions passed; Operation report: 17 assertions passed. 2 inline scripts compile and 25 embedded image URIs match. Source-isolated mock DOM only; native browser, Android and Pages publication unverified. Next: responsive usability checks.

v0.11.107 replaces immediate route launch with a sector-transfer briefing. Both destinations show terrain descriptions, deployment grants and exact arrival scrap; progress, hull, carried scrap, recovered field drops and experimental credits are visible. Selection is read-only and survives return to refit; one explicit deployment action validates wave and destination and uses the existing map/bonus/beginWave path. The preview and sector change share the original floor-based recovery calculation; carried scrap is never discounted. No rewards, combat, saves, research or art changed. 1441 source-isolated assertions passed, 2 inline scripts compile, and 25 embedded image URIs match. Browser fixture extended but not run; actual desktop/Android layout and Pages publication unverified. Next: pause/report, then responsive usability checks.

v0.11.106 replaces the nested research item browser with a direct R&D purchase board. Category controls display affordable choices, ranks and unlock states; each card shows current/next effects, core cost or shortfall, and the original guarded purchase. Chassis shortcuts highlight the target without auto-selecting it. Refund is tucked into Research management with the invested core total and original confirmation. Sandbox uses fixed configured ranks and disables purchases/refunds. No research costs, caps, saves, combat, refit or art changes. Both inline scripts compile, embedded image URIs match, and Source-isolated hangar/research 338, experimental refit 89, field refit 2052, weapon specialization 237 and combat sandbox 60 assertions passed with injected file/CLI and URL query shims; not native browser tests. Browser/device layout and Pages publication unverified. Next: route selection, pause/report and live usability checks.

v0.11.105 simplifies the refit into Upgrades, Experimental and Loadout. Mounted weapon and chassis offers stay together with rarity, actual effects, prices, original guarded purchases and direct shared rerolls. Installed history and component rules are collapsed in place; weapon swaps and auxiliary equipment share one loadout browser. Experimental is a first-class tab, highlighted in amber only when a mounted weapon can actually be specialized; its ready count is bounded by credits and eligible mounts and updates after spending, with zero-credit previews and installed specializations retained. New waves default to Upgrades; repair/deploy remain fixed. No economy, upgrade limits, research, combat, save or art changes. Two inline scripts compile and 39 embedded image URIs match; source-isolated refit UI 89, field refit 2052, specialization 237 and hangar 322 assertions pass with injected file/CLI shims. Updated browser fixture but did not run it; desktop/Android layout and Pages publication unverified. Next: research presentation after owner refit feedback.

v0.11.104 replaces the hangar's operation view with a deployment briefing: chassis selection and inspection are distinct, locked previews block deployment until an available chassis is selected, direct Technology research shortcuts retain the preview, and actual starting hull/armor/speed/damage, weapon mounts, factory components and research-adjusted scrap including zone bonuses are shown. Zone changes update in place; Research and Settings return to Operation instead of offering a deploy action. Sandbox shows fixed configured chassis, zone and loadout and prevents misleading research edits. Normal deployment callback, unlock requirements, combat, art, research costs and saves unchanged. Source-isolated hangar DOM/manifest regression: 322 assertions passed using injected file/CLI shims; inline script blocks compile. Browser fixture extended but not run; desktop/Android geometry, real launch and Pages publication remain unverified. Next: research presentation, route selection, pause/report and live usability checks.

v0.11.103 begins the interface overhaul with a default unified field refit: all mounted weapon and chassis offers, rarity, marginal effects, prices and disabled states together; direct guarded purchases, shared inclusion/reroll/credit status, per-mount Experimental and detailed drill-down, reactor multiplier across mounts, actual repair amount, and salvage confirmation. Existing prices, offers, tokens, rank rules, research, saves and combat remain unchanged. Two inline scripts compile; 39 embedded image URIs unchanged; source-isolated interface 88, field refit 2052 and specialization 237 assertions passed. Updated browser fixture but did not run it; desktop/Android layout and Pages publication unverified. Next: hangar/deployment flow, research/route/pause/report and live usability checks.

v0.11.102 corrects wheeled recon steering and broadens the cleanup-only hostile indicator to include mixed support and routed remnants. Source and mocked runtime checks passed; live browser/device and Pages validation pending.

v0.11.101 adds [Combat Sandbox](https://breytont.github.io/IRONFALL/sandbox.html), seeded scenario setup, isolated progression, consistent build identity and a Phase 1 regression runner. Source validation passed; browser/device and Pages checks pending.

v0.11.100 exposes experimental specializations directly in Weapons, with visible objective credits and an eligible-mount shortcut. Source tests passed; live usability and Pages publication pending.

v0.11.99 corrects optional-objective clear grace and cleanup marker overlap; source checks passed, live and Pages checks pending.

v0.11.98 separates stationary hull facing from turret aim, bounds moving vehicle hull rotation and aligns muzzle origins with displayed barrels. Source tests passed; live visuals/device and Pages validation remain pending.

v0.11.97 adds collision-checked ground vehicle spacing, local traffic detours and overlap recovery. Source-isolated tests passed; live ingress, chokepoint, device and Pages verification remain pending.

v0.11.96 fixes premature retreat removal; routed enemies must physically exit and are tracked separately. Source tests passed; device/Pages validation pending.

v0.11.85 adds Critical Calibration, Impact Disruption and Target Link to Field Engineering. Source-isolated regression: 209,078 offer assertions, 2,005 refit assertions, 237 specialization assertions, 755 component assertions, 5,502 foundation and 54 advanced combat assertions; both inline scripts parse. No live desktop/Android, actual combat balance, audio or Pages publication verified.

v0.11.84 replaces experimental refits with objective-funded weapon specializations, two alternatives per weapon. Source-isolated checks: 237 specialization/objective/projectile assertions, 201,866 offer assertions, 2,005 refit assertions; both inline scripts parse. Live desktop/Android, actual combat balance, audio and Pages publication not verified.

v0.11.82 adds three distinct randomized component offers, four rarity grades and weapon-specific weighting; choices persist within a refit. Source validation passed; browser/mobile, economy and Pages publication unverified.

v0.11.81 replaces automatic weapon scaling and mod trees with bounded individual components, using a temporary direct-selection refit. Source tests passed; balance, browser/mobile and Pages publication unverified.

v0.11.80 begins the approved Field Engineering overhaul: differentiated armor, tuned base weapon roles and staggered weaving rocket volleys. Isolated source tests passed; browser/audio/mobile and Pages publication pending.

v0.11.79 adds vehicle engines, class ability sounds, structure collapse and reactor failure, refit feedback and a measured PCM mix pass. [Sound Lab](https://breytont.github.io/IRONFALL/sound-lab.html) · actual listening and Pages publication pending.

v0.11.69 removes repetitive terrain tiling and abrupt district color blocks while preserving biome palettes and road geometry. Source/pixel checks passed; browser, Android and Pages validation pending.

v0.11.68 improves mobile command-deck layout and touch targets.

v0.11.66 adds map-specific tactical pockets, terrain-aware objective placement and diversified ingress scoring. Source/isolated tests passed; browser, mobile and Pages validation pending.

v0.11.60 completes the scoped artwork cleanup with salvage icons, source-matched prop destruction and expanded gameplay-scale previews. Source/mock checks passed; live visual review and Pages publication unverified.

v0.11.52 adds provisional source-derived VTOL destroyed/crushed ground artwork, preserving crash scale. Browser and Pages publication unverified.

v0.11.51 adds source-matched tank destroyed hull/turret and crushed artwork. Browser and Pages publication remain unverified.

v0.11.50 adds source-matched APC destroyed hull/turret and crushed artwork.

v0.11.49 adds matched light recon destroyed hull/turret and crushed artwork.

v0.11.48 adds depot/extraction artwork and a same-model, same-footprint parked vehicle wreck fix. The derived damage artwork is provisional; browser/Pages and military wrecks remain pending.

[Warehouse / structures](https://breytont.github.io/IRONFALL/?inspect=warehouse&v=0.11.69) · [Vegetation](https://breytont.github.io/IRONFALL/?inspect=vegetation&v=0.11.69) · [Office](https://breytont.github.io/IRONFALL/?inspect=office&v=0.11.69) · [Apartments](https://breytont.github.io/IRONFALL/?inspect=apartments&v=0.11.69) · [Bunker](https://breytont.github.io/IRONFALL/?inspect=bunker&v=0.11.69) · [Rural house](https://breytont.github.io/IRONFALL/?inspect=house&v=0.11.69) · [Adobe](https://breytont.github.io/IRONFALL/?inspect=adobe&v=0.11.69) · [Workshop](https://breytont.github.io/IRONFALL/?inspect=workshop&v=0.11.69) · [Mortar](https://breytont.github.io/IRONFALL/?inspect=mortar&v=0.11.69)

## Start here — project continuity

These are living project references, not a one-time design pitch. Update them as work progresses.

| Document | Purpose |
| --- | --- |
| [AGENTS.md](AGENTS.md) | Instructions for new AI sessions and contributors; read first. |
| [Current handoff](docs/HANDOFF.md) | Last completed work, pending approvals, next task and blockers. |
| [Development roadmap](docs/ROADMAP.md) | Owner-approved phases, playtest findings, task checklist and acceptance gates. |
| [Game design document](docs/GDD.md) | Creative direction, mechanics, progression and scope. |
| [Technical design document](docs/TDD.md) | Architecture, renderer, performance, state, tests and deployment. |
| [Art production guide](docs/ART_GUIDE.md) | Approved visual style and repeatable Longbow component workflow. |
| [Changelog](CHANGELOG.md) | Release milestones and validation history. |

### Starting a fresh chat

Copy this prompt:

> Continue development of IRONFALL at https://github.com/breytont/IRONFALL. Read AGENTS.md first, then docs/HANDOFF.md, ROADMAP.md, GDD.md, TDD.md, ART_GUIDE.md and CHANGELOG.md. Inspect the latest main branch and relevant implementation. Resume the next task in HANDOFF without redesigning approved features or changing the established art workflow. Work within the documented scope, validate changes, and update the handoff before ending the session.

## Run locally

The current game is a standalone HTML/JavaScript Canvas 2D application with embedded sprites. Serve this repository with a static HTTP server (for example, `python -m http.server 8000`) and open `http://localhost:8000`. No build step is needed for index.html.

Desktop: WASD/arrows, Space dash, Q class ability, E auxiliary, M aim toggle, Esc pause. Mobile: floating movement stick, left-side dash and HUD ability controls. Graphics presets and FPS diagnostics are available in the hangar and pause menu. Mobile defaults to Performance mode.

## Contribution workflow

Read AGENTS.md; use a scoped branch and PR, validate the actual game, obtain owner approval for final art, merge and check deployment when possible. Keep research saves, approved visuals and mobile performance intact. Update the living documentation, particularly HANDOFF, before switching conversations.


[Storage Asset Lab](https://breytont.github.io/IRONFALL/?inspect=storage&v=0.11.69)

[Industrial props Asset Lab](https://breytont.github.io/IRONFALL/?inspect=industrialProps&v=0.11.69)

[Barriers Asset Lab](https://breytont.github.io/IRONFALL/?inspect=barriers&v=0.11.69)

[Utilities Asset Lab](https://breytont.github.io/IRONFALL/?inspect=utilities&v=0.11.69)

[Parked vehicles Asset Lab](https://breytont.github.io/IRONFALL/?inspect=vehicles&v=0.11.69)

[Explosions and impacts Asset Lab](https://breytont.github.io/IRONFALL/?inspect=effects&v=0.11.69)

[Projectile Asset Lab](https://breytont.github.io/IRONFALL/?inspect=projectiles&v=0.11.69)

[Road network Asset Lab](https://breytont.github.io/IRONFALL/?inspect=roads&v=0.11.69)
