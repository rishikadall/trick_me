// Minimal sound-effect layer. OFF by default (per spec). No audio files —
// tiny synthesized beeps via WebAudio so the game never ships silent-but-broken
// <audio> tags. Swap this out for real SFX later without touching call sites.

let enabled = false
let ctx: AudioContext | null = null

export function isSoundEnabled() {
  return enabled
}

export function setSoundEnabled(value: boolean) {
  enabled = value
  try {
    localStorage.setItem('trickme:sound', value ? '1' : '0')
  } catch {
    // localStorage can throw in private-mode/blocked contexts — sound
    // preference just won't persist, which is fine.
  }
}

export function loadSoundPreference() {
  try {
    enabled = localStorage.getItem('trickme:sound') === '1'
  } catch {
    enabled = false
  }
  return enabled
}

function getCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
    if (!AudioCtx) return null
    ctx = new AudioCtx()
  }
  return ctx
}

function tone(freq: number, durationMs: number, type: OscillatorType = 'sine', gain = 0.05) {
  if (!enabled) return
  const audio = getCtx()
  if (!audio) return
  if (audio.state === 'suspended') audio.resume().catch(() => {})

  const osc = audio.createOscillator()
  const g = audio.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.value = gain
  osc.connect(g)
  g.connect(audio.destination)
  const now = audio.currentTime
  g.gain.setValueAtTime(gain, now)
  g.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000)
  osc.start(now)
  osc.stop(now + durationMs / 1000)
}

export const sfx = {
  tap: () => tone(420, 60, 'sine', 0.04),
  success: () => {
    tone(660, 90, 'triangle', 0.05)
    setTimeout(() => tone(880, 120, 'triangle', 0.05), 90)
  },
  fail: () => tone(160, 220, 'sawtooth', 0.045),
  whoosh: () => tone(220, 140, 'sine', 0.03),
  reveal: () => tone(990, 160, 'triangle', 0.045),
}
