import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { GameResult } from '../types'
import { sfx } from '../lib/sound'

const EMOJI_POOL = ['🍎', '🍩', '⭐', '🎈', '🍇', '🔷', '🌸', '🍄']

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

export default function Game2Imposter({ onComplete }: { onComplete: (r: GameResult) => void }) {
  const config = useRef({
    emoji: EMOJI_POOL[randInt(0, EMOJI_POOL.length - 1)],
    gridSize: randInt(4, 5),
    hueShift: randInt(14, 30), // smaller = harder to spot
    timeLimitMs: randInt(5500, 8000),
  }).current

  const total = config.gridSize * config.gridSize
  const imposterIndex = useRef(randInt(0, total - 1)).current

  const [selected, setSelected] = useState<number | null>(null)
  const [done, setDone] = useState(false)
  const [timeLeft, setTimeLeft] = useState(config.timeLimitMs)
  const startedAt = useRef(Date.now())
  const finishedRef = useRef(false)

  const finish = (correct: boolean, responseTimeMs: number, timedOut = false) => {
    if (finishedRef.current) return
    finishedRef.current = true
    setDone(true)
    correct ? sfx.success() : sfx.fail()
    const result: GameResult = {
      game: 'imposter',
      correct,
      responseTimeMs,
      meta: { gridSize: config.gridSize, timeLimitMs: config.timeLimitMs, timedOut },
    }
    setTimeout(() => onComplete(result), 1300)
  }

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = config.timeLimitMs - (Date.now() - startedAt.current)
      setTimeLeft(Math.max(0, remaining))
      if (remaining <= 0) {
        clearInterval(interval)
        setSelected(imposterIndex)
        finish(false, config.timeLimitMs, true)
      }
    }, 80)
    return () => clearInterval(interval)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handlePick = (i: number) => {
    if (done) return
    setSelected(i)
    finish(i === imposterIndex, Date.now() - startedAt.current)
  }

  const pct = Math.max(0, (timeLeft / config.timeLimitMs) * 100)

  return (
    <div className="flex flex-col items-center gap-6 px-4 text-center">
      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">FIND THE IMPOSTER</h2>
        <p className="mt-2 text-sm text-white/45">One tile is subtly different. Tap it.</p>
      </div>

      <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-yolk to-pink"
          animate={{ width: `${pct}%` }}
          transition={{ ease: 'linear', duration: 0.08 }}
        />
      </div>
      <span className="sr-only" role="timer">
        {Math.ceil(timeLeft / 1000)} seconds left
      </span>

      <div
        className="grid gap-2 sm:gap-3"
        style={{ gridTemplateColumns: `repeat(${config.gridSize}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: total }).map((_, i) => {
          const isImposter = i === imposterIndex
          const isSelected = selected === i
          let ring = 'border-white/5'
          if (done && isImposter) ring = 'border-cyan ring-2 ring-cyan'
          if (done && isSelected && !isImposter) ring = 'border-pink ring-2 ring-pink'

          return (
            <button
              key={i}
              onClick={() => handlePick(i)}
              disabled={done}
              aria-label={done ? (isImposter ? `Tile ${i + 1}, the different one` : `Tile ${i + 1}`) : `Tile ${i + 1}`}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border bg-white/5 text-lg transition-colors sm:h-12 sm:w-12 sm:text-2xl ${ring} ${
                !done ? 'hover:bg-white/10 active:scale-90' : ''
              }`}
              style={{ transition: 'transform 0.12s ease, background-color 0.15s ease' }}
            >
              <motion.span
                style={isImposter ? { filter: `hue-rotate(${config.hueShift}deg) saturate(0.8)` } : undefined}
                animate={done && isImposter ? { scale: [1, 1.3, 1] } : {}}
                transition={{ duration: 0.4 }}
              >
                {config.emoji}
              </motion.span>
            </button>
          )
        })}
      </div>

      <p className="min-h-[1.5rem] text-sm font-semibold">
        {done && (selected === imposterIndex ? <span className="text-cyan">Nice eye. 👀</span> : <span className="text-pink">Right there. 😈</span>)}
      </p>
    </div>
  )
}
