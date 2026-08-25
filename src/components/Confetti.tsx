import { useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const COLORS = ['#ff3d9a', '#8b5cf6', '#22e0e0', '#ffd23f']

export default function Confetti({ count = 26 }: { count?: number }) {
  const reduceMotion = useReducedMotion()

  const pieces = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 340,
        rotate: Math.random() * 360,
        color: COLORS[i % COLORS.length],
        delay: Math.random() * 0.25,
        size: 6 + Math.random() * 8,
        shape: Math.random() > 0.5 ? '50%' : '3px',
      })),
    [count],
  )

  if (reduceMotion) return null

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex justify-center overflow-hidden" aria-hidden="true">
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-0"
          style={{
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.shape,
          }}
          initial={{ y: -20, x: 0, opacity: 1, rotate: 0 }}
          animate={{ y: 420, x: p.x, opacity: 0, rotate: p.rotate }}
          transition={{ duration: 1.8 + Math.random() * 0.6, delay: p.delay, ease: 'easeIn' }}
        />
      ))}
    </div>
  )
}
