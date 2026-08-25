import { motion } from 'framer-motion'
import { RotateCcw, Sparkles, Frown } from 'lucide-react'
import type { AnalysisResult } from '../types'
import StatBar from './StatBar'
import ShareCard from './ShareCard'
import Confetti from './Confetti'

const STAT_LABELS: [keyof AnalysisResult['stats'], string][] = [
  ['patternRecognition', 'Pattern Recognition'],
  ['reactionSpeed', 'Reaction Speed'],
  ['memory', 'Memory'],
  ['impulsiveness', 'Impulsiveness'],
  ['attention', 'Attention'],
  ['trickResistance', 'Trick Resistance'],
]

export default function Result({
  analysis,
  onPlayAgain,
}: {
  analysis: AnalysisResult
  onPlayAgain: () => void
}) {
  const { profile, stats, verdict } = analysis

  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center px-6 pb-16 pt-14 text-center">
      <Confetti />

      <motion.p
        className="font-display text-xs font-bold uppercase tracking-[0.3em] text-white/40"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        YOU ARE...
      </motion.p>

      <motion.h1
        className="mt-3 max-w-md font-display text-4xl font-black leading-[1.05] sm:text-5xl"
        initial={{ opacity: 0, scale: 0.85, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.1 }}
      >
        <span className="text-5xl sm:text-6xl">{profile.emoji}</span>
        <br />
        <span className="text-gradient">{profile.name}</span>
      </motion.h1>

      <motion.p
        className="mt-4 max-w-sm text-sm leading-relaxed text-white/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
        {profile.description}
      </motion.p>

      <motion.div
        className="mt-10 grid w-full max-w-sm grid-cols-1 gap-4 sm:grid-cols-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        {STAT_LABELS.map(([key, label], i) => (
          <StatBar key={key} label={label} value={stats[key]} index={i} delay={0.5 + i * 0.08} />
        ))}
      </motion.div>

      <motion.div
        className="mt-9 grid w-full max-w-sm grid-cols-1 gap-3 sm:grid-cols-2"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.1 }}
      >
        <div className="rounded-2xl border border-cyan/20 bg-cyan/5 p-4 text-left">
          <div className="mb-1.5 flex items-center gap-1.5 text-cyan">
            <Sparkles size={14} />
            <span className="font-display text-xs font-bold uppercase tracking-wide">Greatest strength</span>
          </div>
          <p className="text-sm text-white/70">{profile.strength}</p>
        </div>
        <div className="rounded-2xl border border-pink/20 bg-pink/5 p-4 text-left">
          <div className="mb-1.5 flex items-center gap-1.5 text-pink">
            <Frown size={14} />
            <span className="font-display text-xs font-bold uppercase tracking-wide">Weakness</span>
          </div>
          <p className="text-sm text-white/70">{profile.weakness}</p>
        </div>
      </motion.div>

      <motion.div
        className="mt-6 max-w-sm rounded-2xl border border-white/10 bg-white/5 p-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.25 }}
      >
        <p className="font-display text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
          AI verdict
        </p>
        <p className="mt-1.5 text-sm italic text-white/75">"{verdict}"</p>
      </motion.div>

      <motion.div
        className="mt-10 max-w-sm"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.4 }}
      >
        <p className="font-display text-xl font-black sm:text-2xl">Thanks for playing! 🎉</p>
        <p className="mt-1.5 text-sm text-white/50">
          Think your brain could dodge the tricks a second time?
        </p>
      </motion.div>

      <motion.div
        className="mt-6 w-full max-w-sm"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.55 }}
      >
        <button
          onClick={onPlayAgain}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink via-violet to-cyan py-3.5 font-display text-sm font-bold tracking-wide text-ink"
        >
          <RotateCcw size={16} /> PLAY AGAIN?
        </button>

        <div className="mt-4">
          <ShareCard analysis={analysis} />
        </div>
      </motion.div>
    </div>
  )
}