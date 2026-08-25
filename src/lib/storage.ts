// Deliberately thin. TRICK ME doesn't need a backend or a durable game
// state machine in localStorage (that's how you get corrupted-refresh bugs).
// We only persist small, non-critical bits that make repeat visits nicer.

const KEYS = {
  lastProfileId: 'trickme:lastProfileId',
  playCount: 'trickme:playCount',
} as const

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function safeSet(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // ignore — private browsing / storage disabled
  }
}

export function getLastProfileId(): string | null {
  return safeGet(KEYS.lastProfileId)
}

export function setLastProfileId(id: string) {
  safeSet(KEYS.lastProfileId, id)
}

export function bumpPlayCount(): number {
  const current = Number(safeGet(KEYS.playCount) ?? '0') || 0
  const next = current + 1
  safeSet(KEYS.playCount, String(next))
  return next
}

export function getPlayCount(): number {
  return Number(safeGet(KEYS.playCount) ?? '0') || 0
}
