import { motion, useReducedMotion } from 'framer-motion'

const COLOR_CYCLE = [
  'from-pink to-violet',
  'from-violet to-cyan',
  'from-cyan to-yolk',
  'from-yolk to-pink',
  'from-pink to-cyan',
  'from-violet to-yolk',
]

export default function StatBar({
  label,
  value,
  index,
  delay = 0,
}: {
  label: string
  value: number
  index: number
  delay?: number
}) {
  const reduceMotion = useReducedMotion()
  const gradient = COLOR_CYCLE[index % COLOR_CYCLE.length]

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="font-display text-xs font-semibold tracking-[0.14em] text-white/70 uppercase">
          {label}
        </span>
        <motion.span
          className="font-display text-sm font-bold tabular-nums text-white"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.5 }}
        >
          {value}
        </motion.span>
      </div>
      <div
        className="h-3 w-full overflow-hidden rounded-full bg-white/10"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${gradient}`}
          initial={{ width: reduceMotion ? `${value}%` : '0%' }}
          animate={{ width: `${value}%` }}
          transition={{ duration: reduceMotion ? 0 : 1, delay, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  )
}
