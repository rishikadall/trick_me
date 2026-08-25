import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import type { GameResult } from '../types'
import { sfx } from '../lib/sound'

type Phase = 'reveal' | 'cover' | 'shuffle' | 'guess' | 'result'

const CUP_COLORS = ['from-violet to-violet-soft', 'from-violet to-violet-soft', 'from-violet to-violet-soft']

function Cup({
  color,
  lifted,
  onClick,
  disabled,
  ringClass,
  label,
}: {
  color: string
  lifted: boolean
  onClick: () => void
  disabled: boolean
  ringClass?: string
  label: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="absolute inset-x-0 top-0 z-10 h-full focus-visible:outline-none disabled:cursor-default"
    >
      <motion.div
        className={`h-full w-full rounded-b-2xl rounded-t-[999px] bg-gradient-to-b ${color} shadow-card ${ringClass ?? ''}`}
        style={{ clipPath: 'polygon(18% 0%, 82% 0%, 100% 100%, 0% 100%)' }}
        animate={{ y: lifted ? '-72%' : '0%', rotate: lifted ? -6 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      />
    </button>
  )
}

export default function Game1Cups({ onComplete }: { onComplete: (r: GameResult) => void }) {
  const ballCupId = useRef(Math.floor(Math.random() * 3)).current
  const swaps = useRef(5 + Math.floor(Math.random() * 3)).current
  const [order, setOrder] = useState([0, 1, 2]) // order[slot] = cupId
  const [phase, setPhase] = useState<Phase>('reveal')
  const [selectedCupId, setSelectedCupId] = useState<number | null>(null)
  const promptShownAt = useRef<number | null>(null)
  const swapCountRef = useRef(0)

  useEffect(() => {
    const t = setTimeout(() => setPhase('cover'), 1000)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (phase !== 'cover') return
    sfx.whoosh()
    const t = setTimeout(() => setPhase('shuffle'), 500)
    return () => clearTimeout(t)
  }, [phase])

  useEffect(() => {
    if (phase !== 'shuffle') return
    const interval = setInterval(() => {
      setOrder((prev) => {
        const next = [...prev]
        const i1 = Math.floor(Math.random() * 3)
        let i2 = Math.floor(Math.random() * 3)
        while (i2 === i1) i2 = Math.floor(Math.random() * 3)
        ;[next[i1], next[i2]] = [next[i2], next[i1]]
        return next
      })
      swapCountRef.current += 1
      if (swapCountRef.current >= swaps) {
        clearInterval(interval)
        setTimeout(() => {
          setPhase('guess')
          promptShownAt.current = Date.now()
        }, 350)
      }
    }, 460)
    return () => clearInterval(interval)
  }, [phase, swaps])

  const handlePick = (cupId: number) => {
    if (phase !== 'guess') return
    const responseTimeMs = promptShownAt.current ? Date.now() - promptShownAt.current : 0
    const correct = cupId === ballCupId
    setSelectedCupId(cupId)
    setPhase('result')
    correct ? sfx.success() : sfx.fail()

    const result: GameResult = { game: 'cups', correct, responseTimeMs, meta: { swaps } }
    setTimeout(() => onComplete(result), 1500)
  }

  return (
    <div className="flex flex-col items-center gap-10 px-4 text-center">
      <div>
        <h2 className="font-display text-2xl font-bold sm:text-3xl">
          {phase === 'guess' || phase === 'result' ? "WHERE'S THE BALL?" : 'WATCH CLOSELY'}
        </h2>
        <p className="mt-2 min-h-[1.25rem] text-sm text-white/45">
          {phase === 'reveal' && 'One of these cups is hiding a ball.'}
          {phase === 'cover' && 'Covering it up...'}
          {phase === 'shuffle' && 'No peeking — just eyes.'}
          {phase === 'guess' && 'Tap the cup you think it\u2019s under.'}
          {phase === 'result' && (selectedCupId === ballCupId ? 'YOU SAW THAT? 👀' : 'GOTCHA. 😈')}
        </p>
      </div>

      <div className="flex items-end justify-center gap-5 sm:gap-8">
        {order.map((cupId) => {
          const lifted =
            (phase === 'reveal' && cupId === ballCupId) ||
            (phase === 'result' && (cupId === ballCupId || cupId === selectedCupId))

          let ring = ''
          if (phase === 'result' && cupId === selectedCupId) {
            ring = cupId === ballCupId ? 'ring-4 ring-cyan' : 'ring-4 ring-pink'
          } else if (phase === 'result' && cupId === ballCupId) {
            ring = 'ring-4 ring-cyan/70'
          }

          return (
            <motion.div
              layout
              key={cupId}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
              className="relative h-32 w-24 sm:h-44 sm:w-32"
            >
              {cupId === ballCupId && (
                <motion.div
                  className="absolute bottom-3 left-1/2 z-0 h-5 w-5 -translate-x-1/2 rounded-full bg-yolk shadow-glowYolk"
                  initial={false}
                  animate={{ opacity: lifted ? 1 : 0, scale: lifted ? 1 : 0.4 }}
                  transition={{ duration: 0.2 }}
                />
              )}
              <Cup
                color={CUP_COLORS[cupId]}
                lifted={lifted}
                disabled={phase !== 'guess'}
                onClick={() => handlePick(cupId)}
                ringClass={ring}
                label={`Cup, position ${order.indexOf(cupId) + 1}`}
              />
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
