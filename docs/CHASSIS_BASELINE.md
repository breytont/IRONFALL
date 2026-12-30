# Chassis comparison before R12d

102 first-sector simulations on the forest map with no combat research. Tests used the v0.11.174 balance values. The perimeter change in v0.11.175 does not affect the pre-commander combat in these trials.

Run `node tests/continuous-operations.cjs --balance 13` and repeat with seeds 43, 67, 97, 127 and 157. The optional test uses the real 60 Hz combat loop with mocked rendering and storage. The pilot steers every 0.2 seconds and prioritizes objectives, pods and nearby scrap, favoring new mounts and then power, damage, cycle, armor or hull. Equal seeds give a common start. Different kills and upgrades change later random draws.

- Mode 0 uses the autocannon on every frame with the same movement and emergency dash rules.
- Mode 2 keeps that pilot and uses each signature starter. Vanguard repeats the same control, so its six repeated results are not independent evidence.
- Mode 1 uses signature starters and chassis-specific dash rules. Wraith and Vanguard dash near contacts. Longbow retreats. Bastion pauses when free of destinations and dashes under close pressure. Kodiak charges nearby armor or groups.
- Mode 3 tests extra stops for Bastion and more selective rams with escape dashes for Kodiak.

| Frame | Mode | Seconds by seed in listed order | Mean seconds | Mean kills | Mean level | Mean dashes |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Wraith | 0 | 203, 236, 240, 183, 89, 172 | 187.2 | 333.2 | 5.7 | 2.3 |
| Vanguard | 0 | 409, 368, 399, 186, 290, 381 | 338.8 | 650.5 | 9.7 | 11.2 |
| Bastion | 0 | 405, 331, 298, 304, 203, 330 | 311.8 | 596.8 | 9.0 | 3.2 |
| Kodiak | 0 | 377, 360, 358, 259, 256, 407 | 336.2 | 675.7 | 9.8 | 7.2 |
| Longbow | 0 | 326, 185, 184, 186, 200, 406 | 247.8 | 489.3 | 7.7 | 1.3 |
| Wraith | 2 | 184, 194, 237, 240, 189, 198 | 207.0 | 355.2 | 6.2 | 3.0 |
| Vanguard | 2 | 409, 368, 399, 186, 290, 381 | 338.8 | 650.5 | 9.7 | 11.2 |
| Bastion | 2 | 383, 445, 395, 395, 387, 373 | 396.3 | 805.5 | 11.3 | 10.7 |
| Kodiak | 2 | 305, 280, 376, 189, 204, 322 | 279.3 | 523.7 | 8.2 | 6.5 |
| Longbow | 2 | 326, 270, 290, 182, 430, 360 | 309.7 | 638.3 | 9.7 | 3.3 |
| Wraith | 1 | 249, 229, 244, 212, 192, 178 | 217.3 | 388.5 | 6.7 | 45.5 |
| Vanguard | 1 | 394, 410, 207, 201, 194, 373 | 296.5 | 577.7 | 8.8 | 45.5 |
| Bastion | 1 | 370, 395, 445, 538, 404, 477 | 438.2 | 845.5 | 12.2 | 34.0 |
| Kodiak | 1 | 332, 394, 361, 338, 373, 363 | 360.2 | 727.0 | 10.7 | 38.2 |
| Longbow | 1 | 306, 205, 359, 372, 341, 321 | 317.3 | 623.3 | 9.0 | 57.7 |
| Bastion | 3 | 360, 494, 371, 359, 356, 382 | 387.0 | 776.0 | 11.3 | 29.0 |
| Kodiak | 3 | 244, 342, 364, 427, 391, 307 | 345.8 | 685.8 | 10.2 | 26.7 |

101 trials secured the objective. No pilot reached 540 seconds. These are small paired samples of opening combat, not player win rates or commander difficulty. Damage shares below are pooled hull loss by source across mode 1. Longer survival changes the enemies present.

## Recommendations to test

- Wraith was consistently weakest. Try 110 hull instead of 100 first. Infantry and light vehicles accounted for roughly 40% of its mode 1 damage. Preserve the mobility advantage.
- Keep Vanguard as the control. More frequent dashes did not reliably improve results.
- Bastion's railgun helped more than frequent stops. Siege systems averaged 77 seconds online and 4.8 interceptions in mode 1. Mechs dealt 55% of damage. Try shortening setup from 1s to 0.75s with a clearer deployment cue before changing armor or damage.
- Kodiak gained about 81 seconds with intentional charges over the common pilot with rockets, improving in five of six pairs. Close Assault covered about 52% of the aggressive runs. Test a 5s recharge instead of 5.5s to make an escape easier. Keep the impact damage and mitigation unchanged.
- Keep Longbow unchanged until phone visibility and player aim are evaluated.
- Test each adjustment separately. Compare human and simulated runs before applying a global difficulty increase.

## v0.11.176 follow-up

Repeated the same 102 forest trials with the three approved adjustments. The last column counts longer, equal and shorter survival in whole seconds for the same six seeds. Each trial uses one chassis. The two unchanged chassis repeated their previous survival times. These simulations exercise combat logic and cannot evaluate human use of the new visual cues.

| Frame | Mode | Old mean seconds | New mean seconds | Mean kills | Mean level | Mean dashes | Longer / equal / shorter |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Wraith | 0 | 187.2 | 227.3 | 410.7 | 6.8 | 4.3 | 5/1/0 |
| Wraith | 2 | 207.0 | 214.7 | 375.8 | 6.5 | 3.3 | 5/1/0 |
| Wraith | 1 | 217.3 | 242.2 | 441.5 | 7.2 | 51.0 | 5/1/0 |
| Vanguard | 0 | 338.8 | 338.8 | 650.5 | 9.7 | 11.2 | 0/6/0 |
| Vanguard | 2 | 338.8 | 338.8 | 650.5 | 9.7 | 11.2 | 0/6/0 |
| Vanguard | 1 | 296.5 | 296.5 | 577.7 | 8.8 | 45.5 | 0/6/0 |
| Bastion | 0 | 311.8 | 339.3 | 664.5 | 9.8 | 4.0 | 3/2/1 |
| Bastion | 2 | 396.3 | 432.0 | 885.8 | 12.5 | 10.7 | 4/2/0 |
| Bastion | 1 | 438.2 | 440.7 | 913.0 | 12.8 | 33.2 | 2/0/4 |
| Bastion | 3 | 387.0 | 373.7 | 737.0 | 10.8 | 26.2 | 3/0/3 |
| Kodiak | 0 | 336.2 | 336.2 | 675.7 | 9.8 | 7.2 | 0/6/0 |
| Kodiak | 2 | 279.3 | 279.3 | 523.7 | 8.2 | 6.5 | 0/6/0 |
| Kodiak | 1 | 360.2 | 334.7 | 680.7 | 10.2 | 36.7 | 2/0/4 |
| Kodiak | 3 | 345.8 | 407.2 | 811.7 | 11.7 | 33.5 | 5/0/1 |
| Longbow | 0 | 247.8 | 247.8 | 489.3 | 7.7 | 1.3 | 0/6/0 |
| Longbow | 2 | 309.7 | 309.7 | 638.3 | 9.7 | 3.3 | 0/6/0 |
| Longbow | 1 | 317.3 | 317.3 | 623.3 | 9.0 | 57.7 | 0/6/0 |

- Wraith gained survival time in 15 of 18 comparisons and tied in three. Its mobility pilot averaged 242 seconds, up from 217.
- Bastion's railgun with common movement gained 36 seconds. With specialized tactics the average barely changed, with four shorter runs and two large gains. Longer stops alone did not reliably help.
- Kodiak's selective rams and escape dashes gained 61 seconds on average. Aggressive charging lost 25 seconds. Keeping an exit matters more than simply dashing as soon as possible.
- All 102 pilots secured the objective but none reached the 540-second commander trigger. Use a stronger pilot and controlled commander scenarios for R12d before drawing conclusions about extraction odds.
