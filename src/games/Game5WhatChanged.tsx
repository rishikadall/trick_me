import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameResult } from '../types'
import { sfx } from '../lib/sound'

const POOL = ['🍕', '🪴', '🎸', '🐱', '☕', '📚', '🎮', '🧦', '🪁', '🐶', '🎯', '🧃']

type ChangeType = 'replace' | 'color' | 'missing' | 'position'

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

type Phase = 'memorize' | 'blank' | 'reveal' | 'result'

export default function Game5WhatChanged({ onComplete }: { onComplete: (r: GameResult) => void }) {
  const original = useRef(shuffle(POOL).slice(0, 6)).current
  const spare = useRef(shuffle(POOL.filter((e) => !original.includes(e)))[0]).current
  const changeType = useRef<ChangeType>(
    (['replace', 'color', 'missing', 'position'] as ChangeType[])[Math.floor(Math.random() * 4)],
  ).current

  // Computed exactly once via lazy useState initializer — NOT useRef(fn).current(),
  // which would silently re-run (and re-randomize) on every render.
  const [built] = useState(() => {
    const grid = [...original]
    let correctIndices: number[] = []
    const i = Math.floor(Math.random() * grid.length)

    if (changeType === 'replace') {
      grid[i] = spare
      correctIndices = [i]
    } else if (changeType === 'missing') {
      grid[i] = ''
      correctIndices = [i]
    } else if (changeType === 'color') {
      correctIndices = [i]
    } else {
      let j = Math.floor(Math.random() * grid.length)
      while (j === i) j = Math.floor(Math.random() * grid.length)
      ;[grid[i], grid[j]] = [grid[j], grid[i]]
      correctIndices = [i, j]
    }
    return { grid, correctIndices, colorIndex: changeType === 'color' ? i : -1 }
  })

  const [phase, setPhase] = useState<Phase>('memorize')
  const [selected, setSelected] = useState<number | null>(null)
  const revealAt = useRef<number | null>(null)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('blank'), 2000)
    return () => clearTimeout(t1)
  }, [])

  useEffect(() => {
    if (phase !== 'blank') return
    const t = setTimeout(() => {
      setPhase('reveal')
      revealAt.current = Date.now()
    }, 450)
    return () => clearTimeout(t)
  }, [phase])

  const handlePick = (i: number) => {
    if (phase !== 'reveal') return
    const responseTimeMs = revealAt.current ? Date.now() - revealAt.current : 0
    const correct = built.correctIndices.includes(i)
    setSelected(i)
    setPhase('result')
    correct ? sfx.success() : sfx.fail()
    const result: GameResult = { game: 'changed', correct, responseTimeMs, meta: { changeType } }
    setTimeout(() => onComplete(result), 1400)
  }

  const displayGrid = phase === 'memorize' ? original : built.grid

  return (
    <div className="flex flex-col items-center gap-6 px-4 text-center">
      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          {phase === 'memorize' ? 'TAKE A LOOK' : 'WHAT CHANGED?'}
        </h2>
        <p className="mt-2 text-sm text-white/45">
          {phase === 'memorize' && 'Study the scene for a second.'}
          {phase === 'blank' && 'Blink and it\u2019s gone.'}
          {phase === 'reveal' && 'Tap the thing that\u2019s different now.'}
          {phase === 'result' &&
            (built.correctIndices.includes(selected ?? -1) ? 'Sharp eyes. 👁️' : 'It was right there. 😈')}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'blank' ? (
          <motion.div
            key="blank"
            className="flex h-40 items-center justify-center text-3xl text-white/20 sm:h-44"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            ✨
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            className="grid grid-cols-3 gap-3"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            {displayGrid.map((emoji, i) => {
              const isCorrectSpot = phase === 'result' && built.correctIndices.includes(i)
              const isWrongPick = phase === 'result' && selected === i && !built.correctIndices.includes(i)
              let ring = 'border-white/5'
              if (isCorrectSpot) ring = 'border-cyan ring-2 ring-cyan'
              if (isWrongPick) ring = 'border-pink ring-2 ring-pink'

              return (
                <button
                  key={i}
                  onClick={() => handlePick(i)}
                  disabled={phase !== 'reveal'}
                  aria-label={emoji ? `Item ${i + 1}: ${emoji}` : `Item ${i + 1}: empty slot`}
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl border bg-white/5 text-3xl transition-transform active:scale-90 sm:h-20 sm:w-20 sm:text-4xl ${ring} ${
                    !emoji ? 'border-dashed' : ''
                  }`}
                >
                  <span
                    style={
                      phase !== 'memorize' && i === built.colorIndex
                        ? { filter: 'hue-rotate(150deg) saturate(1.4)' }
                        : undefined
                    }
                  >
                    {emoji}
                  </span>
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
