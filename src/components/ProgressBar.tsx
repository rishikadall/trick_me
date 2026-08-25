import { motion } from 'framer-motion'
import { GAME_LABELS, GameId } from '../types'

const ORDER: GameId[] = ['cups', 'imposter', 'memory', 'trick', 'changed']

export default function ProgressBar({ current }: { current: GameId }) {
  const index = ORDER.indexOf(current)

  return (
    <div className="w-full max-w-md mx-auto px-1" role="group" aria-label="Game progress">
      <div className="flex items-center justify-between mb-2">
        <span className="font-display text-xs tracking-[0.2em] text-white/50 uppercase">
          {GAME_LABELS[current]}
        </span>
        <span
          className="font-display text-sm text-cyan tabular-nums"
          aria-label={`Game ${index + 1} of ${ORDER.length}`}
        >
          {index + 1} / {ORDER.length}
        </span>
      </div>
      <div className="flex gap-1.5">
        {ORDER.map((g, i) => (
          <div key={g} className="relative h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
            {i < index && <div className="absolute inset-0 bg-cyan/70 rounded-full" />}
            {i === index && (
              <motion.div
                layoutId="progress-fill"
                className="absolute inset-0 rounded-full bg-gradient-to-r from-pink via-violet to-cyan"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                style={{ originX: 0 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
