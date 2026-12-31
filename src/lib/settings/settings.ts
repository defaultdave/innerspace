import { WORLDS, type WorldId } from '../worlds/worlds'

export const DURATIONS = [3, 5, 10] as const
export type Minutes = (typeof DURATIONS)[number]
export type Motion = 'still' | 'gentle'

export interface Settings {
  readonly world: WorldId
  readonly minutes: Minutes
  readonly motion: Motion
  readonly sound: boolean
  readonly volume: number
}

const KEY = 'innerspace.settings'

export const defaults = (reducedMotion: boolean): Settings => ({
  world: 'cosmos', minutes: 5, motion: reducedMotion ? 'still' : 'gentle', sound: false, volume: 0.4,
})

/** Saved text is untrusted: every field is checked, and anything odd falls back to its default. */
export function parseSettings(text: string | null, fallback: Settings): Settings {
  let raw: unknown
  try { raw = JSON.parse(text ?? 'null') } catch { return fallback }
  if (typeof raw !== 'object' || raw === null) return fallback
  const r = raw as Record<string, unknown>
  return {
    world: WORLDS.find((w) => w.id === r.world)?.id ?? fallback.world,
    minutes: DURATIONS.find((d) => d === r.minutes) ?? fallback.minutes,
    motion: r.motion === 'still' || r.motion === 'gentle' ? r.motion : fallback.motion,
    sound: typeof r.sound === 'boolean' ? r.sound : fallback.sound,
    volume: typeof r.volume === 'number' && r.volume >= 0 && r.volume <= 1 ? r.volume : fallback.volume,
  }
}

// Storage can be blocked by the browser. The app works without it, so a failure only means nothing is remembered.
export function loadSettings(fallback: Settings): Settings {
  try { return parseSettings(localStorage.getItem(KEY), fallback) } catch { return fallback }
}
export function saveSettings(s: Settings): boolean {
  try { localStorage.setItem(KEY, JSON.stringify(s)); return true } catch { return false }
}
export function forgetSettings(): boolean {
  try { localStorage.removeItem(KEY); return true } catch { return false }
}
