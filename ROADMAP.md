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

## Announcer personality and comedy direction (W08 + W09)
- The announcer is a lively, funny female game-show host, not merely a reader of status messages. Classic mode: playful absurdity, situational jokes, witty reactions to speed, streaks, skipped words, close finishes, records and comebacks. Humor targets the game/situation, never a player's identity, intelligence or appearance. No humiliating losing teams.
- Kids mode: warm, silly, age-appropriate humor (animals, imaginary rockets, dancing socks, funny sounds), encouragement and curiosity. Short, clear phrases, no sarcasm, insults, double meanings, frightening effects or excessive stimulation. Never shame incorrect guesses; preserve time and intelligibility of educational clues. Adjust delivery and humor to age bands.
- Native-quality ES/CA/EN writing, localized jokes rather than literal translations. Initial target: at least 100 distinct short lines per mode per language, organized by event. Shuffle without immediate repetition; vary intensity, avoid constant commentary, keep critical cues short and prioritize clues/countdown. Configurable commentary frequency (low/normal/high) independent of voice volume; mute and child mode respected. SFX remain audible alongside voice; do not announce the current answer.
- Quality gates: humor, naturalness, variety, age suitability, timing and intelligibility each strictly >8/10, with actual listening tests and player feedback. Kids content receives a separate review. No approval based only on number of lines or syntax checks.

### Anti-repetition and contextual variation
- Use separate phrase pools by event, mode, locale and intensity, including ready, go, normal/fast correct, streak tiers, skip, timeout, near finish, comeback, tie, record, victory and educational review. Target at least 8–12 alternatives per common event and at least 100 authored lines per mode/locale (expand beyond 100 as needed).
- Shuffle-bag selection per pool: exhaust the pool before repeating, prevent repeats across bag boundaries, retain recent phrase IDs across rematches locally, and apply a global cooldown for similar wording. No forced spoken comment for every ordinary correct/skip; SFX always provide immediate feedback when enabled.
- Context-aware variations based on streak, speed, score difference, remaining time and age band; optional safe team-name insertion (no answer leakage). Voice delivery and SFX variants should vary within consistent loudness and timing limits. Keep important cues understandable and never interrupt educational clues for a joke.
- Tests: deterministic seeded selection, no duplicates before pool exhaustion, no immediate repeats after reshuffle/rematch when alternatives exist, no wrong locale/mode, and no queue buildup during rapid play. Player listening tests must score perceived variety and humor independently above 8/10, including multiple consecutive rounds.

### W11 — Hangman / Ahorcado (new user requirement)
- Additional mode using the same local multilingual decks: guess individual letters (vowels and consonants) or the whole hidden word/phrase. Reveal matching occurrences at once; preserve spaces and punctuation; handle Spanish accents and ñ, Catalan accents and ç, and English letters correctly. Show remaining attempts, used letters, and clear progress.
- Touch keyboard, optional physical keyboard, configurable attempts, difficulty/category, time limit and optional vowel hints. Duplicate guesses must not consume an attempt. Turn/team scoring and cooperative play must have explicit, fair rules. Use an age-appropriate non-violent visual metaphor (e.g. building a rocket / collecting stars) in Kids mode, with descriptive hints and positive feedback.
- SFX + localized humorous announcer variants per event, no revealing the hidden answer; distinct correct-letter, wrong-letter, word-complete and round-end feedback. Reuse centralized state and audio architecture rather than stacking overrides.
- Acceptance: unit and browser tests for repeated letters, repeated guesses, punctuation, accents, full-word guesses, win/loss, timer, team handoff, locales, accessibility and kids mode. All applicable departments, including audio, must individually exceed 8/10 before approval.

### W11 — Voice-first Hangman (additional user requirement)
- Hangman must support spoken guesses: the microphone listens for a letter (vowel/consonant) or an explicit full-word attempt; an on-screen keyboard and typed full-word input remain available as accessibility/offline fallback. Use push-to-talk by default, visible microphone state, explicit permission and stop/cancel, no background recording.
- Recognize the selected ES/CA/EN locale, including spoken letter names, alternate pronunciations and accent normalization without conflating ñ/n or ç/c. Ambiguous/low-confidence recognition and unintelligible audio must not consume attempts; show the recognized guess and allow confirmation/correction. No penalty for silence or unavailable API. Pause recognition while announcer/SFX plays to prevent self-triggering; resume only according to the explicit mic interaction.
- Prefer supported on-device speech recognition; browser/platform network requirements must be disclosed and keyboard fallback must remain fully usable offline. Never claim offline voice recognition without device evidence. No audio retention in app.
- Acceptance: real-device recognition tests for vowels/consonants, locale variations, whole-word guesses, noise, denied permission, unavailable recognition, duplicate letters and voice/SFX interaction; voice UX, recognition reliability and audio quality each >8/10. Kids mode requires age-appropriate mic controls and no pressure for pronunciation errors.

### W04 — Original cohesive illustration atlas
- One square 5×5 transparent spritesheet, equal cells, no captions, grid lines or embedded text. Consistent 2.5D game-show collectible art: faceted bevels, violet/indigo bases, lavender rim lighting, lime highlights, restrained gold for awards, consistent camera and lighting. Keep each subject within its cell with generous transparent padding. No emoji look.
- Atlas order (left to right, top to bottom):
  1. classic lightning cards; 2. kids open book + star; 3. voice hangman hidden-letter tiles + microphone; 4. cooperative interlocking cards; 5. survival stopwatch + shield.
  6. animals paw; 7. food burger; 8. objects toolbox; 9. jobs hard hat; 10. movies clapperboard.
  11. geography globe; 12. video games controller; 13. Christmas tree; 14. sports ball; 15. custom deck blank cards + pencil.
  16. speed lightning medal; 17. combo flame medal; 18. accuracy target medal; 19. wisdom book medal; 20. champion trophy.
  21. record crown; 22. achievement star badge; 23. timer; 24. microphone; 25. three-step podium.
- Functional interface icons remain lightweight SVG; use raster atlas for illustrations, achievements and mode art. Extract with deterministic cell coordinates, verify visual alignment and padding, optimize WebP with alpha, accessible text labels, offline precaching; keep the original atlas and manifest. Acceptance includes visual cohesion, legibility at small sizes, contrast and no cropping or layout shifts; each >8/10.
### W08 — Dynamic television-show score
- Original instrumental adaptive music with independent master/SFX/voice/music channels; build tension from remaining round and word time; add musical layers as streak increases; smooth intensity transitions and distinct cues for ready, finish and victory. Kids soundtrack is gentler and more playful; no stressful escalation.
- Preserve audible announcer and critical SFX through ducking and controlled dynamics. Stop or pause music when leaving/backgrounding, resume safely, no network dependency for score. Test music profile, mute, pause/resume, transition timing, audio clipping and listening on real mobile devices; each subdepartment >8/10.
