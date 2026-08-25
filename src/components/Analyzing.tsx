import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const LINES = [
  'Reviewing your reaction times...',
  'Cross-referencing your hesitation...',
  'Checking who fell for the buttons...',
  'Calculating trick resistance...',
  'Almost got you figured out...',
]

export default function Analyzing({ onDone }: { onDone: () => void }) {
  const [lineIndex, setLineIndex] = useState(0)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    const lineTimer = setInterval(() => setLineIndex((i) => Math.min(i + 1, LINES.length - 1)), 420)
    const doneTimer = setTimeout(onDone, 2000)
    return () => {
      clearInterval(lineTimer)
      clearTimeout(doneTimer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div
      className="flex min-h-[100dvh] flex-col items-center justify-center px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <motion.div
        className="relative flex h-24 w-24 items-center justify-center"
        animate={reduceMotion ? {} : { rotate: 360 }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'linear' }}
      >
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-pink border-r-violet border-b-cyan" />
        <span className="text-3xl">🔮</span>
      </motion.div>

      <h2 className="mt-8 font-display text-2xl font-bold sm:text-3xl">
        I THINK I'VE FIGURED YOU OUT.
      </h2>
      <p className="mt-3 min-h-[1.5rem] text-sm text-white/50">{LINES[lineIndex]}</p>
    </div>
  )
}
