import type { AnalysisResult, GameResult, PlayerProfile, StatBlock } from '../types'

// ---------------------------------------------------------------------------
// analyzePlayer(results) — the one function the rest of the app depends on.
//
// Today this is 100% local, deterministic, rule-based math. No network call,
// no API key, nothing that can fail or spin forever.
//
// TODO(AI agent v2): swap the body of `craftVerdict()` (and optionally the
// profile `description`) for a call to an LLM, e.g.:
//
//   const res = await fetch('/api/analyze', {
//     method: 'POST',
//     body: JSON.stringify({ results, stats }),
//   })
//   const { verdict, description } = await res.json()
//
// The prompt would hand the model: per-game correctness, response times,
// hesitation flags, which trick-buttons were picked, and the already-computed
// stat block — then ask for 1–2 sentences of personalized, in-character
// commentary. Everything else in this file (scoring, profile selection)
// can stay exactly as-is; the LLM only needs to *narrate* the numbers, not
// invent them. Keep a local fallback (this file) in case the call fails.
// ---------------------------------------------------------------------------

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(n)))
}

/** 1 when correct, 0 when not — kept as a named helper for readability below. */
function hit(r: GameResult | undefined) {
  return r?.correct ? 1 : 0
}

/** Maps a response time onto 0..1, where 0 = slow, 1 = fast. */
function speedFactor(ms: number, fastMs: number, slowMs: number) {
  const t = (slowMs - ms) / (slowMs - fastMs)
  return Math.max(0, Math.min(1, t))
}

function byGame(results: GameResult[]) {
  return {
    cups: results.find((r) => r.game === 'cups'),
    imposter: results.find((r) => r.game === 'imposter'),
    memory: results.find((r) => r.game === 'memory'),
    trick: results.find((r) => r.game === 'trick'),
    changed: results.find((r) => r.game === 'changed'),
  }
}

export function computeStats(results: GameResult[]): StatBlock {
  const { cups, imposter, memory, trick, changed } = byGame(results)

  const avgMs =
    results.reduce((sum, r) => sum + r.responseTimeMs, 0) / Math.max(1, results.length)

  // --- Pattern Recognition: tracking the ball + spotting the odd one + the delta
  const patternRecognition = clamp(
    hit(cups) * 34 +
      hit(imposter) * 28 +
      hit(changed) * 28 +
      speedFactor(cups?.responseTimeMs ?? 2000, 700, 4000) * 10,
  )

  // --- Reaction Speed: purely about tempo across the whole session
  const reactionSpeed = clamp(speedFactor(avgMs, 500, 3800) * 100)

  // --- Memory: accuracy first, a small bump for being fast about it too
  const memoryScore = clamp(
    hit(memory) * 72 + speedFactor(memory?.responseTimeMs ?? 2500, 800, 4500) * 28,
  )

  // --- Impulsiveness: from the trick-button game — fast + wrong = impulsive,
  // slow + right = deliberate. Falls back to overall speed if trick data is thin.
  const trickRounds = (trick?.meta?.rounds as { correct: boolean; responseTimeMs: number }[]) ?? []
  const impulsiveClicks = trickRounds.filter((r) => !r.correct && r.responseTimeMs < 900).length
  const cautiousClicks = trickRounds.filter((r) => r.correct && r.responseTimeMs > 1400).length
  const impulsiveness = clamp(
    50 +
      impulsiveClicks * 18 -
      cautiousClicks * 14 +
      speedFactor(avgMs, 500, 3800) * 15 -
      (hit(trick) ? 5 : 10),
  )

  // --- Attention: the two "spot the visual difference" games carry this
  const attention = clamp(
    hit(imposter) * 48 +
      hit(changed) * 42 +
      hit(memory) * 10 +
      speedFactor(imposter?.responseTimeMs ?? 3000, 900, 5000) * 0, // accuracy-led on purpose
  )

  // --- Trick Resistance: literally "did the psychology game fool you" +
  // a small credit from not falling for the cup shuffle either
  const trickAccuracy = trickRounds.length
    ? trickRounds.filter((r) => r.correct).length / trickRounds.length
    : hit(trick)
  const trickResistance = clamp(trickAccuracy * 78 + hit(cups) * 14 + hit(changed) * 8)

  return {
    patternRecognition,
    reactionSpeed,
    memory: memoryScore,
    impulsiveness,
    attention,
    trickResistance,
  }
}

// ---------------------------------------------------------------------------
// Profiles — 8 total. Checked top-to-bottom; first match wins. Order encodes
// priority, e.g. a strong Lie Detector beats a middling Pattern Hunter even
// if both thresholds technically pass.
// ---------------------------------------------------------------------------

const PROFILES: Record<string, PlayerProfile> = {
  lieDetector: {
    id: 'lieDetector',
    emoji: '🔮',
    name: 'THE HUMAN LIE DETECTOR',
    tagline: "You don't fall for it. Any of it.",
    description:
      "Reverse psychology, misleading buttons, decoy answers — none of it works on you. You read the fine print before you touch anything, and it shows.",
    strength: 'You notice what the interface is actually trying to do, not just what it says.',
    weakness: "That same suspicion means you're occasionally slower than people who just wing it.",
  },
  patternHunter: {
    id: 'patternHunter',
    emoji: '🕵️',
    name: 'THE PATTERN HUNTER',
    tagline: "You don't trust coincidences.",
    description:
      "Give you three random objects and you'll immediately start looking for the hidden rule. Most of the time, you find it — even when there wasn't one to begin with.",
    strength: 'You spot structure other people scroll straight past.',
    weakness: 'You sometimes see patterns that aren\u2019t there. 👀',
  },
  laserEye: {
    id: 'laserEye',
    emoji: '👁️',
    name: 'THE LASER EYE',
    tagline: 'Nothing moves without you clocking it.',
    description:
      "Your visual attention is doing more work than everyone else's. The imposter, the swap, the one pixel out of place — you catch it almost before it registers consciously.",
    strength: 'Extremely strong visual pattern-spotting under time pressure.',
    weakness: 'All that scanning is expensive — you tire of busy screens faster than most.',
  },
  overthinker: {
    id: 'overthinker',
    emoji: '🧠',
    name: 'THE OVERTHINKER',
    tagline: 'Correct. Eventually.',
    description:
      "You get there — accuracy isn't the problem. But you probably stared at that button about four seconds longer than it needed. We could see you thinking.",
    strength: "When you commit to an answer, it's usually the right one.",
    weakness: 'Speed. Just... speed.',
  },
  chaosGremlin: {
    id: 'chaosGremlin',
    emoji: '😈',
    name: 'THE CHAOS GREMLIN',
    tagline: "You don't overthink. You simply choose.",
    description:
      'Instructions are more of a suggestion to you. You click fast, commit hard, and sort out whether it was right afterward. Bold strategy.',
    strength: 'Decisive under pressure — you never freeze.',
    weakness: 'Decisive is not the same as correct.',
  },
  luckyGuesser: {
    id: 'luckyGuesser',
    emoji: '🍀',
    name: 'THE LUCKY GUESSER',
    tagline: 'Fast, right, and a little suspicious about it.',
    description:
      "You moved quickly through this entire thing and somehow landed on more correct answers than you had any right to. We're not saying it's luck. We're not NOT saying that either.",
    strength: 'An uncanny knack for the right call, even under time pressure.',
    weakness: "Inconsistent — brilliant one round, wildly off the next.",
  },
  memoryMachine: {
    id: 'memoryMachine',
    emoji: '🧲',
    name: 'THE MEMORY MACHINE',
    tagline: 'You held the whole scene in your head.',
    description:
      'Six objects, two seconds, no problem. Your working memory is doing the heavy lifting here — you encoded the scene like a snapshot and read it back almost perfectly.',
    strength: 'Rapid, accurate short-term recall under a hard time limit.',
    weakness: 'Once the moment passes, so does the detail — you rely on catching it the first time.',
  },
  steadyMind: {
    id: 'steadyMind',
    emoji: '🧘',
    name: 'THE STEADY MIND',
    tagline: 'Balanced. Unbothered. Hard to read.',
    description:
      "Nothing about you spikes hard in either direction — not impulsive, not glacial, not a savant at any one thing. Which, honestly, might be the most quietly dangerous profile here.",
    strength: 'Consistent across very different kinds of challenges.',
    weakness: "No single superpower to lean on when it actually counts.",
  },
}

function selectProfile(stats: StatBlock, results: GameResult[]): PlayerProfile {
  const { patternRecognition, reactionSpeed, memory, impulsiveness, attention, trickResistance } =
    stats
  const { memory: memoryResult } = byGame(results)
  const itemCount = Number(memoryResult?.meta?.itemCount ?? 0)

  if (trickResistance >= 85 && impulsiveness <= 45) return PROFILES.lieDetector
  if (memory >= 88 && itemCount >= 7) return PROFILES.memoryMachine
  if (patternRecognition >= 85 && trickResistance >= 70) return PROFILES.patternHunter
  if (attention >= 85 && patternRecognition >= 60) return PROFILES.laserEye
  if (impulsiveness >= 72 && reactionSpeed >= 65) return PROFILES.chaosGremlin
  if (reactionSpeed >= 75 && (patternRecognition + attention + memory) / 3 >= 60) {
    return PROFILES.luckyGuesser
  }
  if (reactionSpeed <= 45 && (patternRecognition + attention + memory) / 3 >= 65) {
    return PROFILES.overthinker
  }
  return PROFILES.steadyMind
}

function craftVerdict(stats: StatBlock, results: GameResult[]): string {
  // Local, rule-based "commentary." See the TODO at the top of this file for
  // where an LLM call would slot in to make this genuinely personalized.
  const trick = results.find((r) => r.game === 'trick')
  const trickRounds = (trick?.meta?.rounds as { correct: boolean }[]) ?? []
  const suspicious = trickRounds.filter((r) => r.correct).length

  const lines: string[] = []

  if (suspicious >= 2) {
    lines.push(
      `You were suspicious of the obvious answer ${suspicious} time${suspicious === 1 ? '' : 's'}. Honestly? I respect it.`,
    )
  } else if (suspicious === 1) {
    lines.push("You caught the trick once. The rest of the time, the trick caught you.")
  } else {
    lines.push('I said "don\u2019t," and you did. Every single time. I almost feel bad.')
  }

  if (stats.reactionSpeed >= 80) {
    lines.push("Also — you're fast. Suspiciously fast.")
  } else if (stats.reactionSpeed <= 35) {
    lines.push("You took your time on basically everything. I noticed. I counted.")
  }

  return lines.join(' ')
}

export function analyzePlayer(results: GameResult[]): AnalysisResult {
  const stats = computeStats(results)
  const profile = selectProfile(stats, results)
  const verdict = craftVerdict(stats, results)
  return { profile, stats, verdict }
}
