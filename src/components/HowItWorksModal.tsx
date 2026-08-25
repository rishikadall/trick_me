import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

const STEPS = [
  { emoji: '🥤', title: "Where's the Ball?", body: 'Track a ball through a cup shuffle. Classic.' },
  { emoji: '🔍', title: 'Find the Imposter', body: "One tile in the grid isn't like the others." },
  { emoji: '🧠', title: 'Remember This', body: 'Memorize a scene. Spot what wasn\u2019t there.' },
  { emoji: '😈', title: "Don't Fall For It", body: 'Read carefully — the buttons are lying to some of you.' },
  { emoji: '🔀', title: 'What Changed?', body: 'One thing in the scene is different. Find it.' },
]

export default function HowItWorksModal({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm px-4 pb-4 sm:pb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="how-it-works-title"
          className="w-full max-w-md rounded-3xl border border-ink-line bg-ink-card p-6 shadow-card"
          initial={{ y: 40, opacity: 0, scale: 0.96 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between mb-5">
            <h2 id="how-it-works-title" className="font-display text-xl font-bold">
              How it works
            </h2>
            <button
              ref={closeRef}
              onClick={onClose}
              className="rounded-full p-1.5 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <ul className="space-y-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/5 text-xl">
                  {s.emoji}
                </div>
                <div>
                  <p className="font-display text-sm font-semibold text-white">
                    {i + 1}. {s.title}
                  </p>
                  <p className="text-sm text-white/55">{s.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-xs text-white/40 leading-relaxed">
            Afterward you'll get a playful, entirely unscientific brain profile based on how you
            actually played — not a real psychological assessment. Just vibes and math.
          </p>

          <button
            onClick={onClose}
            className="mt-5 w-full rounded-2xl bg-white/10 py-3 font-display text-sm font-semibold tracking-wide hover:bg-white/15 transition-colors"
          >
            Got it
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
