import { useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import AmbientShapes from './AmbientShapes'
import HowItWorksModal from './HowItWorksModal'
import { isSoundEnabled, setSoundEnabled } from '../lib/sound'

export default function Landing({ onPlay }: { onPlay: () => void }) {
  const [showHow, setShowHow] = useState(false)
  const [sound, setSound] = useState(isSoundEnabled())

  const toggleSound = () => {
    const next = !sound
    setSound(next)
    setSoundEnabled(next)
  }

  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      <AmbientShapes />

      <button
        onClick={toggleSound}
        className="absolute right-4 top-4 z-10 rounded-full border border-white/10 bg-white/5 p-2.5 text-white/60 hover:text-white hover:bg-white/10 transition-colors"
        aria-pressed={sound}
        aria-label={sound ? 'Mute sound effects' : 'Unmute sound effects'}
      >
        {sound ? <Volume2 size={18} /> : <VolumeX size={18} />}
      </button>

      <motion.div
        className="relative z-10 flex max-w-lg flex-col items-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      >
        <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-white/60 uppercase">
          ✦ a small, questionable experiment
        </span>

        <h1 className="font-display text-6xl font-black leading-[0.95] tracking-tight sm:text-8xl">
          <span className="text-gradient">TRICK</span>{' '}
          <span className="relative inline-block">
            ME
            <motion.span
              className="absolute -right-3 -top-2 text-2xl sm:text-4xl"
              animate={{ rotate: [0, 12, -8, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.2 }}
              aria-hidden="true"
            >
              ✨
            </motion.span>
          </span>
        </h1>

        <p className="mt-6 font-display text-lg font-medium text-white/80 sm:text-xl">
          5 tiny games. 1 very questionable brain profile.
        </p>

        <p className="mt-3 max-w-sm text-sm text-white/45">
          Let's see how easily your brain can be fooled.
        </p>

        <motion.button
          onClick={onPlay}
          className="group relative mt-10 overflow-hidden rounded-full bg-gradient-to-r from-pink via-violet to-cyan px-12 py-4 font-display text-lg font-bold tracking-wide text-ink shadow-glowViolet"
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
        >
          <span className="relative z-10">PLAY</span>
          <motion.span
            className="absolute inset-0 bg-white/25"
            initial={{ x: '-100%' }}
            whileHover={{ x: '100%' }}
            transition={{ duration: 0.6 }}
          />
        </motion.button>

        <button
          onClick={() => setShowHow(true)}
          className="mt-5 text-sm font-medium text-white/50 underline decoration-white/20 underline-offset-4 hover:text-white/80 transition-colors"
        >
          How it works
        </button>
      </motion.div>

      {showHow && <HowItWorksModal onClose={() => setShowHow(false)} />}
    </div>
  )
}
