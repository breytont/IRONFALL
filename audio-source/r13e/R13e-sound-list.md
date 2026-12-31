# IRONFALL R13e | Optional sound production sheet

This folder is for source WAVs. It is outside the runtime asset folders. The game does not load these files automatically. Anything committed to the public repository is public. Keep the Ableton project and full-resolution masters wherever you normally work. Send only sounds you created or have permission to distribute in a game.

## First listening test

Start with weapons/machine_01.wav, weapons/cannon_01.wav and movement/heavyStep_01.wav. One version of each is enough to test the mix. The game schedules sustained fire and footsteps. Export one shot or footfall per file.

## Export

- WAV, PCM, 48 kHz, 24-bit preferred. Existing 44.1 kHz or 16-bit WAVs are fine.
- Mono for positional effects. Stereo is fine for ambience. No baked-in panning or movement across the stereo field.
- Start close to the transient, preserve the natural tail, avoid clicks. Leave a few dB of peak headroom. Skip normalization and master limiting. Keep intentional mechanical layers together.
- Use the exact case below. Each ID starts at _01.wav. Optional alternate takes use _02.wav, _03.wav and so on. Counts are targets, not minimums. Durations include the tail.
- Keep weather, long room reverb, warning tones and impacts separate from weapon launches.

## Proposed files

| Folder | ID | Takes | Seconds | Direction |
|---|---|---:|---|---|
| weapons | machine | 4 | 0.10-0.18 | One tight crack and fast metallic action. Check repeated playback at 0.16 s spacing and faster. |
| weapons | cannon | 3 | 0.30-0.50 | One solid midrange punch and a heavy cycling bolt. Leave space before the next 0.52 s shot. |
| weapons | heavy | 3 | 0.60-1.00 | Rail discharge with a sharp electrical snap, deep body and ringing steel. Fire immediately, no precharge. |
| weapons | laser | 3 | 0.12-0.23 | Short hot capacitor discharge, restrained electrical sizzle. |
| weapons | missile | 3 | 0.45-0.85 | Tube ejection followed by sustained motor ignition. |
| weapons | rocket | 4 | 0.12-0.25 | Single rocket, quick gritty ignition. No burst or impact. |
| movement | lightStep | 4 | 0.16-0.28 | Light actuator, quick hard contact. |
| movement | mediumStep | 4 | 0.22-0.36 | Footplate impact followed by piston compression. |
| movement | heavyStep | 4 | 0.32-0.50 | Weighty contact, short suspension knock and hydraulic release. Keep audible midrange. |
| movement | dash | 3 | 0.30-0.60 | Thruster ignition, air rush and cutoff. |
| movement | ram | 3 | 0.20-0.45 | Heavy metal collision. |
| impacts | hullHit | 4 | 0.12-0.35 | Close armor strike heard inside cockpit. |
| impacts | armorHit | 4 | 0.10-0.30 | Exterior plate hit with short metallic tail. |
| impacts | explosion | 4 | 0.50-1.10 | Vehicle destruction, low punch and short debris. |
| impacts | collapse | 2 | 0.8-1.6 | Structural failure and rubble. |
| impacts | debris | 3 | 0.20-0.55 | Small loose metal or concrete scattering. |
| vehicles | airFlyby | 2 | 2.0-3.0 | Single bomber pass, strongest point near 1.5 seconds. |
| vehicles | rotor | 1 | 3-6 | Seamless VTOL rotor and turbine bed. |
| vehicles | tankDrive | 1 | 3-6 | Seamless engine and tread bed. |
| environment | sand, gravel, paved, concrete, water | 3 each | 0.10-0.35 | Optional contact-only layers, no mech sound. Example gravel_01.wav. |
| environment | forest, desert, city, coast, industrial, fort | 1 each | 15-30 | Quiet seamless stereo ambience, no guns, radio, alerts or music. Example forest_01.wav. |

## Integration responsibilities

The engine will need a loader, per-bank level matching, limits for repeated triggers and fallback when clips are missing. Proposed armorHit, material layers and seamless loops need dedicated routing. Warning tones, interface audio, distance filtering, randomization, spatialization and the final mix can be handled in code. Reward audio and music are later milestones.