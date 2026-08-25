import { useState } from 'react'
import { motion } from 'framer-motion'
import { Share2, Copy, Check } from 'lucide-react'
import type { AnalysisResult } from '../types'

export default function ShareCard({ analysis }: { analysis: AnalysisResult }) {
  const [copied, setCopied] = useState(false)
  const { profile, stats } = analysis

  const shareText = [
    'TRICK ME',
    `${profile.emoji} ${profile.name}`,
    '',
    `Pattern Recognition ${stats.patternRecognition}`,
    `Memory ${stats.memory}`,
    `Reaction Speed ${stats.reactionSpeed}`,
    '',
    `"${profile.tagline}"`,
    '',
    'Find out how easily your brain gets fooled 👉',
  ].join('\n')

  const handleShare = async () => {
    const shareData = {
      title: 'TRICK ME',
      text: shareText,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
    }

    if (navigator.share && navigator.canShare?.(shareData) !== false) {
      try {
        await navigator.share(shareData)
        return
      } catch {
        // user cancelled or share failed — fall through to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareData.url ?? ''}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // clipboard blocked — silently no-op, the card is still on-screen to screenshot
    }
  }

  return (
    <div className="w-full max-w-sm">
      <motion.div
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-ink-card to-ink p-6 shadow-card"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-violet/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-pink/25 blur-3xl" />

        <div className="relative flex items-center justify-between">
          <span className="font-display text-xs font-bold tracking-[0.25em] text-white/50">TRICK ME</span>
          <span className="text-2xl">{profile.emoji}</span>
        </div>

        <h3 className="relative mt-3 font-display text-xl font-black leading-tight">{profile.name}</h3>
        <p className="relative mt-1 text-sm italic text-white/50">"{profile.tagline}"</p>

        <div className="relative mt-5 space-y-2 border-t border-white/10 pt-4">
          {[
            ['Pattern Recognition', stats.patternRecognition],
            ['Memory', stats.memory],
            ['Reaction Speed', stats.reactionSpeed],
          ].map(([label, value]) => (
            <div key={label as string} className="flex items-center justify-between text-sm">
              <span className="text-white/55">{label}</span>
              <span className="font-display font-bold text-white">{value}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.button
        onClick={handleShare}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 py-3.5 font-display text-sm font-semibold tracking-wide text-white/80 transition-colors hover:bg-white/5"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
      >
        {copied ? (
          <>
            <Check size={16} /> COPIED
          </>
        ) : (
          <>
            <Share2 size={16} /> SHARE MY RESULT
          </>
        )}
      </motion.button>
      {copied && (
        <p className="mt-2 text-center text-xs text-white/40">
          <Copy size={11} className="mr-1 inline" /> Result copied — paste it anywhere.
        </p>
      )}
    </div>
  )
}
