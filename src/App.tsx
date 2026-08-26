import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Landing from './components/Landing'
import ProgressBar from './components/ProgressBar'
import FeedbackBeat from './components/FeedbackBeat'
import Analyzing from './components/Analyzing'
import Result from './components/Result'
import Game1Cups from './games/Game1Cups'
import Game2Imposter from './games/Game2Imposter'
import Game3Memory from './games/Game3Memory'
import Game4TrickButtons from './games/Game4TrickButtons'
import Game5WhatChanged from './games/Game5WhatChanged'
import { analyzePlayer } from './lib/analyzePlayer'
import { loadSoundPreference } from './lib/sound'
import { bumpPlayCount, setLastProfileId } from './lib/storage'
import type { AnalysisResult, GameId, GameResult } from './types'

// Read the saved sound preference once, before first render.
loadSoundPreference()

const GAME_ORDER: GameId[] = ['cups', 'imposter', 'memory', 'trick', 'changed']

type Phase = 'landing' | 'playing' | 'analyzing' | 'result'

const HESITATE_MS = 2600
const GOOD_LINES = ['👀 Nice.', 'Nailed it.', 'Too easy for you.']
const BAD_LINES = ['😈 Got you.', 'Tricked you.', 'Not this time.']

function makeBeat(result: GameResult) {
  if (result.responseTimeMs > HESITATE_MS) {
    return { headline: 'You hesitated.', tone: 'neutral' as const }
  }
  if (result.correct) {
    return { headline: GOOD_LINES[Math.floor(Math.random() * GOOD_LINES.length)], tone: 'good' as const }
  }
  return { headline: BAD_LINES[Math.floor(Math.random() * BAD_LINES.length)], tone: 'bad' as const }
}

export default function App() {
  const [phase, setPhase] = useState<Phase>('landing')
  console.log('PHASE:', phase, 'gameIndex:', useRef(0).current) // TEMP DEBUG
  const [gameIndex, setGameIndex] = useState(0)
  const [results, setResults] = useState<GameResult[]>([])
  const [beat, setBeat] = useState<ReturnType<typeof makeBeat> | null>(null)
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)

  const startGame = () => {
    setResults([])
    setGameIndex(0)
    setPhase('playing')
  }

  const handleGameComplete = (result: GameResult) => {
    setResults((prev) => [...prev, result])
    setBeat(makeBeat(result))
  }

  const handleBeatDone = () => {
    setBeat(null)
    if (gameIndex + 1 < GAME_ORDER.length) {
      setGameIndex((i) => i + 1)
    } else {
      setPhase('analyzing')
    }
  }

  const handleAnalyzingDone = () => {
    const computed = analyzePlayer(results)
    setAnalysis(computed)
    setLastProfileId(computed.profile.id)
    bumpPlayCount()
    setPhase('result')
  }

  const handlePlayAgain = () => {
    setAnalysis(null)
    setResults([])
    setGameIndex(0)
    setPhase('landing')
  }

  const currentGame = GAME_ORDER[gameIndex]

  return (
    <div className="min-h-[100dvh] w-full bg-ink">
      <AnimatePresence mode="wait">
        {phase === 'landing' && (
          <motion.div key="landing" exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Landing onPlay={startGame} />
          </motion.div>
        )}

        {phase === 'playing' && (
          <motion.div
            key="playing"
            className="flex min-h-[100dvh] flex-col gap-10 px-4 pb-16 pt-8 sm:pt-12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ProgressBar current={currentGame} />

            <div className="flex flex-1 items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentGame}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3 }}
                  className="w-full"
                >
                  {currentGame === 'cups' && <Game1Cups onComplete={handleGameComplete} />}
                  {currentGame === 'imposter' && <Game2Imposter onComplete={handleGameComplete} />}
                  {currentGame === 'memory' && <Game3Memory onComplete={handleGameComplete} />}
                  {currentGame === 'trick' && <Game4TrickButtons onComplete={handleGameComplete} />}
                  {currentGame === 'changed' && <Game5WhatChanged onComplete={handleGameComplete} />}
                </motion.div>
              </AnimatePresence>
            </div>

            {beat && (
              <FeedbackBeat headline={beat.headline} tone={beat.tone} onDone={handleBeatDone} />
            )}
          </motion.div>
        )}

        {phase === 'analyzing' && (
          <motion.div key="analyzing" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Analyzing onDone={handleAnalyzingDone} />
          </motion.div>
        )}

        {phase === 'result' && analysis && (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35 }}
          >
            <Result analysis={analysis} onPlayAgain={handlePlayAgain} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
