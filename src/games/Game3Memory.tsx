import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameResult } from '../types'
import { sfx } from '../lib/sound'

const POOL = ['🍎', '🔑', '🎸', '🌙', '🐸', '⭐', '🎧', '🧢', '🌵', '🍩', '🦋', '📎', '🎲', '🍉']

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

type Phase = 'memorize' | 'blank' | 'choose' | 'result'

export default function Game3Memory({ onComplete }: { onComplete: (r: GameResult) => void }) {
  const itemCount = useRef(6 + Math.floor(Math.random() * 3)).current // 6-8
  const pick = useRef(shuffled(POOL).slice(0, itemCount + 1)).current
  const shown = useRef(pick.slice(0, itemCount)).current
  const decoy = useRef(pick[itemCount]).current
  const options = useRef(shuffled(pick)).current

  const [phase, setPhase] = useState<Phase>('memorize')
  const [selected, setSelected] = useState<string | null>(null)
  const choosePromptAt = useRef<number | null>(null)

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('blank'), 5000)
    return () => clearTimeout(t1)
  }, [])

  useEffect(() => {
    if (phase !== 'blank') return
    const t = setTimeout(() => {
      setPhase('choose')
      choosePromptAt.current = Date.now()
    }, 500)
    return () => clearTimeout(t)
  }, [phase])

  const handlePick = (emoji: string) => {
    if (phase !== 'choose') return
    const responseTimeMs = choosePromptAt.current ? Date.now() - choosePromptAt.current : 0
    const correct = emoji === decoy
    setSelected(emoji)
    setPhase('result')
    correct ? sfx.success() : sfx.fail()
    const result: GameResult = { game: 'memory', correct, responseTimeMs, meta: { itemCount } }
    setTimeout(() => onComplete(result), 1400)
  }

  return (
    <div className="flex flex-col items-center gap-6 px-4 text-center">
      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          {phase === 'memorize' ? 'REMEMBER THIS' : "WHICH ONE WASN'T THERE?"}
        </h2>
        <p className="mt-2 text-sm text-white/45">
          {phase === 'memorize' && 'Take a quick look...'}
          {phase === 'blank' && 'Okay, gone.'}
          {phase === 'choose' && 'Tap the one you never saw.'}
          {phase === 'result' && (selected === decoy ? 'Sharp memory. 🧠' : "That one was there. 😈")}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'memorize' && (
          <motion.div
            key="memorize"
            className="grid grid-cols-4 gap-3 sm:grid-cols-4"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            {shown.map((emoji, i) => (
              <motion.div
                key={emoji}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/5 text-3xl sm:h-16 sm:w-16"
              >
                {emoji}
              </motion.div>
            ))}
          </motion.div>
        )}

        {phase === 'blank' && (
          <motion.div
            key="blank"
            className="flex h-14 items-center justify-center text-white/30 sm:h-16"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <span className="text-3xl">🤔</span>
          </motion.div>
        )}

        {(phase === 'choose' || phase === 'result') && (
          <motion.div
            key="choose"
            className="grid grid-cols-4 gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {options.map((emoji) => {
              const isDecoy = emoji === decoy
              const isSelected = selected === emoji
              let ring = 'border-white/5'
              if (phase === 'result' && isDecoy) ring = 'border-cyan ring-2 ring-cyan'
              if (phase === 'result' && isSelected && !isDecoy) ring = 'border-pink ring-2 ring-pink'

              return (
                <button
                  key={emoji}
                  onClick={() => handlePick(emoji)}
                  disabled={phase === 'result'}
                  aria-label={`Choice ${emoji}`}
                  className={`flex h-14 w-14 items-center justify-center rounded-xl border bg-white/5 text-3xl transition-transform active:scale-90 sm:h-16 sm:w-16 ${ring}`}
                >
                  {emoji}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
