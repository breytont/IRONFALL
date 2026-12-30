# R12d • Combat research comparison

The same six seeds (13, 43, 67, 97, 127, 157) run at zero investment, two tiers in each branch (16 cores), and all tiers (40 cores). Run `node tests/continuous-operations.cjs --opening 13` and `node tests/continuous-operations.cjs --research 13` with each seed. These are simulated Vanguard trials at 60 Hz with mock rendering and browser storage. Combat outcomes change subsequent random draws.

## Opening combat

Natural field offers, default autocannon, no time skip and the same steering policy as the pre-R12d Vanguard control. Each trial ended before the nine-minute commander. The prior mean was 338.8 seconds. The new unresearched mean fell by about 18%, while a fully researched pilot survived about 38% longer than the new unresearched pilot.

| Cores spent | Survival seconds by seed | Mean seconds | Mean kills | Mean level |
| ---: | --- | ---: | ---: | ---: |
| 0 | 369, 184, 338, 196, 402, 187 | 279.3 | 507.7 | 7.8 |
| 16 | 406, 359, 365, 184, 216, 360 | 315.0 | 630.3 | 9.5 |
| 40 | 401, 351, 396, 538, 315, 310 | 385.2 | 811.2 | 11.5 |

## Commander checkpoints

A separate pilot starts at the commander trigger on Verdant Frontier and must defeat the commander and physically extract to advance to Industrial and then Coast. It skips objectives and the first nine minutes of each sector. It uses the autocannon, railgun and guided missile with 12 fixed upgrades in the first sector and nine additional upgrades per later sector. It starts each checkpoint at full hull to simulate the skipped refit repairs. Enemy escorts, movement, damage, boss behavior, dash and extraction use the game loop. Each encounter allows 170 seconds.

The common build uses only common components. The mixed build uses a fixed mix of common, uncommon and rare components. The rare build uses rare components in every slot, an intentionally favorable stress test. The scripts do not guarantee these offers in normal play. They do not test the value of choosing to reroll.

| Cores | Build | Sector | Reached | Boss kills | Extractions | Mean hull lost | Mean seconds by boss HP band |
| ---: | --- | --- | ---: | ---: | ---: | ---: | --- |
| 0 | common | Forest | 6 | 6 | 6 | 54.8 | 9.9 / 9.5 / 11.4 |
| 0 | common | Industrial | 6 | 0 | 0 | 207.2 | 31.7 / 12.3 / 0.0 |
| 0 | common | Coast | 0 | 0 | 0 | — | — / — / — |
| 0 | mixed | Forest | 6 | 6 | 6 | 47.0 | 9.0 / 5.3 / 7.9 |
| 0 | mixed | Industrial | 6 | 2 | 1 | 215.3 | 19.9 / 20.9 / 14.8 |
| 0 | mixed | Coast | 1 | 1 | 1 | 158.0 | 13.8 / 12.8 / 13.7 |
| 0 | rare | Forest | 6 | 6 | 6 | 31.3 | 8.5 / 4.2 / 6.7 |
| 0 | rare | Industrial | 6 | 6 | 6 | 147.8 | 15.1 / 18.1 / 12.7 |
| 0 | rare | Coast | 6 | 6 | 6 | 121.2 | 9.6 / 9.6 / 9.2 |
| 16 | common | Forest | 6 | 6 | 6 | 53.0 | 8.8 / 6.0 / 9.8 |
| 16 | common | Industrial | 6 | 0 | 0 | 220.8 | 24.3 / 18.1 / 3.1 |
| 16 | common | Coast | 0 | 0 | 0 | — | — / — / — |
| 16 | mixed | Forest | 6 | 6 | 6 | 38.7 | 8.0 / 5.2 / 6.9 |
| 16 | mixed | Industrial | 6 | 3 | 3 | 191.7 | 15.2 / 19.0 / 12.2 |
| 16 | mixed | Coast | 3 | 3 | 3 | 176.7 | 12.7 / 9.3 / 13.1 |
| 16 | rare | Forest | 6 | 6 | 6 | 36.3 | 7.4 / 5.6 / 5.2 |
| 16 | rare | Industrial | 6 | 6 | 6 | 117.7 | 12.1 / 14.7 / 14.3 |
| 16 | rare | Coast | 6 | 6 | 6 | 63.3 | 7.1 / 7.3 / 7.4 |
| 40 | common | Forest | 6 | 6 | 6 | 26.2 | 8.5 / 6.0 / 8.1 |
| 40 | common | Industrial | 6 | 1 | 1 | 211.8 | 21.6 / 24.5 / 14.8 |
| 40 | common | Coast | 1 | 0 | 0 | 244.0 | 19.6 / 17.9 / 3.8 |
| 40 | mixed | Forest | 6 | 6 | 6 | 17.7 | 7.6 / 5.0 / 5.5 |
| 40 | mixed | Industrial | 6 | 6 | 5 | 198.8 | 16.6 / 21.1 / 17.7 |
| 40 | mixed | Coast | 5 | 5 | 5 | 128.6 | 9.9 / 11.6 / 12.7 |
| 40 | rare | Forest | 6 | 6 | 6 | 10.7 | 7.3 / 3.2 / 5.1 |
| 40 | rare | Industrial | 6 | 6 | 6 | 73.8 | 11.9 / 14.3 / 11.5 |
| 40 | rare | Coast | 6 | 6 | 6 | 56.3 | 7.7 / 5.9 / 7.9 |

Means are per attempt that reached the sector. Time is divided into above 67%, 33–67%, and at most 33% boss hull to compare different commander behaviors. A death before a later band contributes zero there. Loss counts actual hull damage up to death and includes escorts. Small samples and different numbers reaching later sectors limit comparisons.

Mixed builds completed 1, 3 and 5 of 6 routes respectively. The rare build completed all six routes even without research. No common-only build completed the route. Keep Foundry pressure and real upgrade availability under review. These are checkpoint results, not end-to-end campaign win rates.
