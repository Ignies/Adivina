# ADIVINA — Roadmap de calidad AAA

Baseline: v18 (deploy successful, JS syntax checked; no real-device or browser end-to-end verification). Audit grade: 5.7/10, NOT ACCEPTED.

## Quality gate
Each work package uses the same scorecard: visual/design 15%, layout/UX 15%, functionality 25%, features/content 15%, feedback/audio 10%, accessibility/performance 10%, maintainability/testing 10%. Strictly greater than 8/10 overall and in each applicable area; no P0/P1 defects, all applicable automated checks pass, and device-dependent acceptance must be evidenced. N/A areas require an explanation and weight redistribution. Unknown or untested is not a pass. Rework and reassess before moving on. Do not equate a successful Pages deployment with an accepted build.

| ID | Work | Acceptance evidence | Status |
|---|---|---|---|
| W01 | Foundation: modularize HTML/JS/CSS, one state machine and one source of truth; test infrastructure and CI | Syntax, unit and browser smoke tests; no stacked overrides; PR/release gates | Pending |
| W02 | Game engine: round, turn, timers, word pool, scoring ledger, fair draws, replay | Deterministic tests for timeout, skip, last word, double input, score sums, ties, rematch | Pending |
| W03 | Mobile sensors and PWA: calibration, lifecycle, orientation, update flow, offline | Android/iOS real-device checks; explicit fallback; offline and update tests | Pending |
| W04 | Art direction and component system: logo, type, palette, spacing, SVG, motion | Consistent design tokens, mobile/desktop snapshots, contrast, reduced motion | Pending |
| W05 | Lobby and onboarding: quick start, profiles, teams, presets, categories, discoverable advanced settings | New users can start in <=15 seconds (measured), no lost settings, multilingual labels | Pending |
| W06 | Gameplay HUD and transitions: ready/countdown, clear timers, feedback, pause/resume | Legible landscape layout, safe areas, no overlays blocking gameplay, complete turn tests | Pending |
| W07 | Reward system: combos, score animation, medals, podium, persistent records | Ledger equals UI, correct tiers, no duplicated animations/announcements, fair ties | Pending |
| W08 | Audio/TTS: expressive female preference, phrase pools, priority queue, volume and offline fallback | No overlapping critical cues, language match, device audio test, mute respected | Pending |
| W09 | Kids: age bands, age-appropriate vocabulary and descriptive clues, review, cooperative mode | At least 150 curated words per language across age bands, no unsuitable content, accessible voice and pacing | Pending |
| W10 | Content and localization: balanced categories, validated translations, custom decks | At least 1000 aligned entries per language as target; duplicate and translation validation | Pending |
| W11 | Product features: modes, local history, achievements, accessibility and optional rule presets | Config persistence, no compulsory accounts, accessibility checks, rules clearly explained | Pending |
| W12 | Release QA: regression, performance, device coverage, update test, packaging | All gates passed; Android Chrome/PWA and iOS Safari checks, documented limitations, release notes | Pending |

## Report template
- Work ID / commit / build
- Scope and changes
- Test evidence, devices, known limitations
- Scores: visual, layout/UX, functionality, features, feedback/audio, accessibility/performance, maintainability/testing
- Weighted overall / pass or rework
- Open blockers and next work (only if accepted)

## Baseline observations
- 98,394 characters in index.html, 9 setup assignments, 6 answer assignments, 3 next assignments, 4 end assignments: high coupling and regression risk.
- Scores spread across multiple wrappers; per-word bonuses not represented in a single round ledger.
- Kids bank has 35 entries; translations and clues uneven.
- Browser TTS varies by device; no guaranteed expressive voice or real device evidence.
- v18 Pages deployment succeeded, but that is not end-to-end validation.
- Keep one shared phone, offline-first, ES/CA/EN and no emojis. Keep the lime/lavender visual identity, no required ads or online account.

## Mandatory audio quality gate (user requirement)
- Audio is an independent, mandatory department: strictly above 8/10; it cannot be averaged away or marked N/A for an audio-related release. Evaluate SFX, announcer expressiveness, mixing/ducking, timing, and multilingual intelligibility individually above 8/10. Other applicable departments retain the same strict cut.
- Layered audio: game SFX and announcer must coexist, not substitute for each other. Correct/skip, ready/go, clock, combo, record and final celebration have distinct SFX. Voice has priority over background/music, with controlled ducking of competing sounds; critical feedback remains audible. Avoid clipping, excessive loudness and unintelligible overlapping speech.
- Independent controls for master, SFX, announcer and music; mute respected. Keep offline fallback and child-friendly feedback. Use the chosen ES/CA/EN language.
- Acceptance: test ready/go, consecutive correct answers, skip/timeout, final seconds, educational clue, record and podium with voice + SFX enabled together, each muted individually, and rapid inputs. Verify on actual Android hardware before audio approval. Browser speech synthesis limitations are recorded, not treated as a quality pass. Subjective sound quality requires listening evidence.
