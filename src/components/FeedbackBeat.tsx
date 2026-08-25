import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Props {
  headline: string
  sub?: string
  tone: 'good' | 'bad' | 'neutral'
  onDone: () => void
  /** ms before auto-advancing. Player can also tap/press any key to skip. */
  duration?: number
}

const TONE_STYLES: Record<Props['tone'], string> = {
  good: 'from-cyan/20 via-transparent to-transparent text-cyan',
  bad: 'from-pink/20 via-transparent to-transparent text-pink',
  neutral: 'from-violet/20 via-transparent to-transparent text-violet-soft',
}

export default function FeedbackBeat({ headline, sub, tone, onDone, duration = 1300 }: Props) {
  useEffect(() => {
    const t = setTimeout(onDone, duration)
    const skip = (e: KeyboardEvent | MouseEvent) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return
      onDone()
    }
    window.addEventListener('keydown', skip)
    window.addEventListener('click', skip)
    return () => {
      clearTimeout(t)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('click', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AnimatePresence>
      <motion.div
        role="status"
        aria-live="polite"
        className={`fixed inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b ${TONE_STYLES[tone]} bg-ink/95 backdrop-blur-sm px-6 text-center`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      >
        <motion.p
          className="font-display text-4xl sm:text-5xl font-bold"
          initial={{ scale: 0.7, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        >
          {headline}
        </motion.p>
        {sub && (
          <motion.p
            className="mt-3 text-white/60 font-body text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
          >
            {sub}
          </motion.p>
        )}
      </motion.div>
    </AnimatePresence>
  )
}
