# DocNexus Film Audio Attribution & Licensing

This document details the audio assets, sound design elements, and licensing sources utilized in the DocNexus product showcase film (`docnexus-film`).

## 1. Background Music (BGM)

| Asset | Track Title / Description | Source & License | Tempo / Specs |
|---|---|---|---|
| `bgm.mp3` | Tech House Electronic Driving Beat / Minimal Arp Synth | Remotion / Shotcraft Royalty-Free BGM Suite | 124 BPM, 44.1kHz Stereo, Loopable |

*Note: An alternate export of the film without BGM (`out/promo-nobgm.mp4`) is provided with all high-precision sound effects intact, suitable for voiceover dubbing or custom music integration.*

## 2. Sound Effects Suite (SFX)

| File | Type / Description | Mixkit SFX Reference & License | Usage in Film |
|---|---|---|---|
| `impact-cine.mp3` | Deep cinematic sub-bass impact with low-end sweep | Mixkit SFX Free License · https://assets.mixkit.co/active_storage/sfx/1143/1143-preview.mp3 | Hero lockup impact, Section transitions |
| `whoosh-fast.mp3` | High-velocity aerodynamic pass | Mixkit SFX Free License · https://assets.mixkit.co/active_storage/sfx/1490/1490-preview.mp3 | Card dealing, quick camera pans |
| `whoosh-big.mp3` | Broad cinematic sweeping whoosh | Mixkit SFX Free License · https://assets.mixkit.co/ | Major scene transitions (Scene 2 -> 3, Scene 4 -> 5) |
| `transition-snap.mp3` | Crisp mechanical snap with punchy air release | Mixkit SFX Free License · https://assets.mixkit.co/active_storage/sfx/3115/3115-preview.mp3 | Filter chip selection, citation badge lock |
| `transition-soft.mp3` | Air zoom vacuum swell | Mixkit SFX Free License · https://assets.mixkit.co/active_storage/sfx/2608/2608-preview.mp3 | Passage drawer slide-in, scope pill activation |
| `click-camera.mp3` | Precise optical shutter click | Mixkit SFX Free License · https://assets.mixkit.co/active_storage/sfx/1133/1133-preview.mp3 | Grounding verification lock, source passage snap |
| `keyboard.mp3` | Tactile mechanical switch keystroke sequence | Mixkit SFX Free License / Mechanical Switch Library | Unhurried query typing sequence (Scene 3) |
| `riser-cine.mp3` | Tension-building cinematic tonal riser | Mixkit SFX Free License / Soundcraft Suite | Ensemble assembly build (Scene 7) |
| `sparkle.mp3` | High-frequency crystalline shimmer | Mixkit SFX Free License / Soundcraft Suite | Knowledge graph node activation, citation highlighting |
| `pop.mp3` | Clean UI bubble burst | Mixkit SFX Free License / Soundcraft Suite | Chip clicks and metadata pill appearance |

## 3. Compliance and License Notice

- All sound design assets are royalty-free for commercial and non-commercial product video showcases.
- The video project retains non-destructive audio mixing in `src/Main.tsx` with discrete gain controls for ducking, SFX volume balancing, and master limiting.
