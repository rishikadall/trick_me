import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { GameResult } from '../types'
import { sfx } from '../lib/sound'

const PRESS_TEXTS = ['PRESS ME', 'CLICK HERE', 'CHOOSE THIS ONE', 'TAP HERE']
const ANTI_TEXTS = ['DON\u2019T PRESS ME', 'DEFINITELY NOT THIS ONE', 'NOT THIS ONE EITHER', 'SERIOUSLY, DON\u2019T', 'AVOID THIS BUTTON']

const CORRECT_LINES = ['You actually listened. Respect.', 'Wait — you read it first? Bold.', 'Correct. Suspiciously correct.']
const WRONG_FORBIDDEN_LINES = ["You picked the forbidden button.", 'I knew you\u2019d do that.', 'Bold of you to ignore the label.']
const WRONG_OTHER_LINES = ['Interesting choice...', 'Sure. Why not.', 'That was... a decision.']

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function makeRound() {
  const correctText = PRESS_TEXTS[Math.floor(Math.random() * PRESS_TEXTS.length)]
  const antis = shuffle(ANTI_TEXTS).slice(0, 2)
  const buttons = shuffle([
    { text: correctText, correct: true },
    { text: antis[0], correct: false },
    { text: antis[1], correct: false },
  ])
  return buttons
}

interface RoundLog {
  correct: boolean
  responseTimeMs: number
  pickedText: string
}

export default function Game4TrickButtons({ onComplete }: { onComplete: (r: GameResult) => void }) {
  const [roundIndex, setRoundIndex] = useState(0)
  const [buttons, setButtons] = useState(() => makeRound())
  const [locked, setLocked] = useState(false)
  const [comment, setComment] = useState<string | null>(null)
  const startedAt = useRef(Date.now())
  const logsRef = useRef<RoundLog[]>([])

  const totalRounds = 3

  const handlePick = (text: string, correct: boolean) => {
    if (locked) return
    setLocked(true)
    const responseTimeMs = Date.now() - startedAt.current
    logsRef.current.push({ correct, responseTimeMs, pickedText: text })
    correct ? sfx.success() : sfx.fail()

    if (correct) {
      setComment(CORRECT_LINES[Math.floor(Math.random() * CORRECT_LINES.length)])
    } else if (text.includes('DON\u2019T') || text.includes('AVOID') || text.includes('DEFINITELY') || text.includes('SERIOUSLY') || text.includes('EITHER')) {
      setComment(WRONG_FORBIDDEN_LINES[Math.floor(Math.random() * WRONG_FORBIDDEN_LINES.length)])
    } else {
      setComment(WRONG_OTHER_LINES[Math.floor(Math.random() * WRONG_OTHER_LINES.length)])
    }

    setTimeout(() => {
      if (roundIndex + 1 >= totalRounds) {
        const rounds = logsRef.current
        const correctCount = rounds.filter((r) => r.correct).length
        const avgMs = rounds.reduce((s, r) => s + r.responseTimeMs, 0) / rounds.length
        const result: GameResult = {
          game: 'trick',
          correct: correctCount >= 2,
          responseTimeMs: avgMs,
          meta: { rounds },
        }
        onComplete(result)
      } else {
        setRoundIndex((i) => i + 1)
        setButtons(makeRound())
        setLocked(false)
        setComment(null)
        startedAt.current = Date.now()
      }
    }, 1100)
  }

  return (
    <div className="flex flex-col items-center gap-6 px-4 text-center">
      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">DON'T FALL FOR IT</h2>
        <p className="mt-2 text-sm text-white/45">
          Read every label. Press the one that actually means it. Round {roundIndex + 1} / {totalRounds}
        </p>
      </div>

      <div className="flex w-full max-w-xs flex-col gap-3">
        {buttons.map((b) => (
          <motion.button
            key={b.text}
            onClick={() => handlePick(b.text, b.correct)}
            disabled={locked}
            whileHover={!locked ? { scale: 1.03 } : {}}
            whileTap={!locked ? { scale: 0.96 } : {}}
            className="rounded-2xl border border-white/10 bg-white/5 px-6 py-4 font-display text-sm font-bold tracking-wide transition-colors hover:bg-white/10 disabled:opacity-70 sm:text-base"
          >
            {b.text}
          </motion.button>
        ))}
      </div>

      <div className="min-h-[1.5rem]">
        <AnimatePresence mode="wait">
          {comment && (
            <motion.p
              key={comment}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm font-semibold text-yolk"
            >
              {comment}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
