import { motion } from 'framer-motion'

// Three soft cup/card silhouettes drifting behind the landing copy — a wink
// at the shell game without literally spoiling Game 1. Purely decorative,
// aria-hidden, and cheap enough to run continuously on mobile.
export default function AmbientShapes() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute left-[8%] top-[18%] h-24 w-20 sm:h-32 sm:w-28 rounded-t-[999px] rounded-b-2xl bg-gradient-to-b from-violet/40 to-violet/5 blur-[1px]"
        animate={{ y: [0, -18, 0], rotate: [0, -4, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute right-[10%] top-[30%] h-20 w-16 sm:h-28 sm:w-24 rounded-t-[999px] rounded-b-2xl bg-gradient-to-b from-pink/40 to-pink/5 blur-[1px]"
        animate={{ y: [0, 14, 0], rotate: [0, 5, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
      />
      <motion.div
        className="absolute left-[20%] bottom-[12%] h-16 w-14 sm:h-24 sm:w-20 rounded-t-[999px] rounded-b-2xl bg-gradient-to-b from-cyan/40 to-cyan/5 blur-[1px]"
        animate={{ y: [0, -12, 0], rotate: [0, 3, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
      />
      <motion.div
        className="absolute right-[16%] bottom-[20%] h-4 w-4 rounded-full bg-yolk shadow-glowYolk"
        animate={{ y: [0, -10, 0], x: [0, 8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
      />
      <div className="absolute inset-0 bg-grain mix-blend-overlay opacity-40" />
    </div>
  )
}
