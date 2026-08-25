# TRICK ME

> 5 tiny games. 1 very questionable brain profile.
> Let's see how easily your brain can be fooled.

A polished, self-contained mini brain-game built as a UX portfolio piece. Five
short games feed a small local "AI-style" analysis engine that assigns the
player one of eight playful personality profiles, complete with animated
stat bars and a shareable result card.

No backend. No API key. Runs entirely in the browser.

---

## Tech stack

- **React 18 + TypeScript**
- **Vite** — dev server & build
- **Tailwind CSS** — styling, custom design tokens (see `tailwind.config.js`)
- **Framer Motion** — every animation and transition in the app
- **Lucide React** — icons

No state management library, no backend, no database. Game state lives in
React state for the session; a few small, non-critical bits (last profile,
play count) persist to `localStorage` — see [Persistence](#persistence).

---

## Getting started

```bash
npm install
npm run dev       # starts a local dev server, usually http://localhost:5173
```

To build for production:

```bash
npm run build      # outputs to /dist
npm run preview    # serve the production build locally to sanity-check it
```

`dist/` is a fully static bundle — HTML, CSS, JS. It can be hosted anywhere
that serves static files (Vercel, Netlify, Cloudflare Pages, GitHub Pages,
S3, etc.). `vite.config.ts` uses `base: './'` so the build also works fine
if it ever ends up served from a subpath instead of a domain root.

---

## Project structure

```
src/
  App.tsx                  the whole state machine: landing → 5 games → analyzing → result
  types.ts                 shared types (GameResult, AnalysisResult, ...)
  index.css                Tailwind layers + a few global a11y/reduced-motion rules

  lib/
    analyzePlayer.ts        <-- the "AI" abstraction. See below.
    sound.ts                 tiny WebAudio beep layer, OFF by default
    storage.ts                thin localStorage helpers

  components/
    Landing.tsx, ProgressBar.tsx, FeedbackBeat.tsx, HowItWorksModal.tsx,
    AmbientShapes.tsx, Analyzing.tsx, Result.tsx, StatBar.tsx,
    ShareCard.tsx, Confetti.tsx

  games/
    Game1Cups.tsx            Where's the Ball?
    Game2Imposter.tsx        Find the Imposter
    Game3Memory.tsx          Remember This
    Game4TrickButtons.tsx    Don't Fall For It
    Game5WhatChanged.tsx     What Changed?
```

Each game component has exactly one job: run its own round(s) and call
`onComplete(result: GameResult)` once with a plain, game-agnostic object
(`{ game, correct, responseTimeMs, meta }`). `App.tsx` collects five of
these, shows a short playful interstitial after each one, and — once all
five are in — hands the array to `analyzePlayer()`.

This means every game is independently swappable, testable, and reusable;
none of them know anything about scoring, profiles, or each other.

---

## Persistence

Nothing about mid-game progress is saved to `localStorage` on purpose — a
refresh mid-session just drops you back at the landing screen instead of
risking a half-corrupted saved state. What *is* saved (all optional,
all wrapped in try/catch so a blocked/private-mode `localStorage` never
throws):

- `trickme:sound` — the sound on/off toggle
- `trickme:lastProfileId` — which profile you got last time
- `trickme:playCount` — how many times you've played

---

## Accessibility

- Every interactive element is a real `<button>` with an `aria-label`.
- Visible focus rings everywhere (`:focus-visible`, high-contrast yellow).
- Correct/incorrect is always communicated with text and icons, never color
  alone (e.g. "YOU SAW THAT? 👀" / "GOTCHA 😈", not just a green/red border).
- `prefers-reduced-motion` is respected globally (CSS transitions/animations
  collapse to ~0ms) and individually in the components doing JS-driven
  animation (stat bars fill instantly, confetti doesn't render, the
  "analyzing" spinner stops spinning) via Framer Motion's `useReducedMotion`.
- Countdown timers expose a `role="timer"` live region for screen readers.

---

## Notes for whoever picks this up next

- Difficulty in Games 2, 3, and 5 is randomized per-play (grid size, item
  count, hue-shift subtlety, change type) rather than escalating across a
  fixed curve — this keeps repeat plays feeling different without needing
  a persisted difficulty ramp.
- Sound is implemented with a few lines of WebAudio (see `lib/sound.ts`)
  rather than audio files, specifically so the "off by default" sound
  toggle is real and instant with zero asset loading. Swap in real SFX
  files later if you want more character — the `sfx.*` call sites won't
  need to change.
- All copy is centralized near the top of each game/profile file, so tone
  and wording are easy to tune without touching layout logic.
