// Shared types for TRICK ME.
// Every mini-game reports a single normalized GameResult (or, for game 4
// which has multiple internal rounds, an aggregated one) so the analysis
// engine never needs to know the internals of any specific game.

export type GameId = 'cups' | 'imposter' | 'memory' | 'trick' | 'changed'

export interface GameResult {
  game: GameId
  /** Was the player's final answer correct? */
  correct: boolean
  /** Time from prompt-shown to answer, in ms. */
  responseTimeMs: number
  /** Free-form per-game details, used only by the analysis engine. */
  meta?: Record<string, unknown>
}

export interface StatBlock {
  patternRecognition: number
  reactionSpeed: number
  memory: number
  impulsiveness: number
  attention: number
  trickResistance: number
}

export interface PlayerProfile {
  id: string
  emoji: string
  name: string
  tagline: string
  description: string
  strength: string
  weakness: string
}

export interface AnalysisResult {
  profile: PlayerProfile
  stats: StatBlock
  verdict: string
}

export type Screen =
  | 'landing'
  | 'cups'
  | 'imposter'
  | 'memory'
  | 'trick'
  | 'changed'
  | 'analyzing'
  | 'result'

export const GAME_SCREENS: Screen[] = ['cups', 'imposter', 'memory', 'trick', 'changed']

export const GAME_LABELS: Record<GameId, string> = {
  cups: "Where's the Ball?",
  imposter: 'Find the Imposter',
  memory: 'Remember This',
  trick: "Don't Fall For It",
  changed: 'What Changed?',
}
