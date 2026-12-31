import { KALEIDOSCOPE, parseKaleidoscope, type Kaleidoscope } from '../kaleidoscope/kaleidoscope'
import { WORLDS, type WorldId } from '../worlds/worlds'

export const DURATIONS = [3, 5, 10] as const
export type Minutes = (typeof DURATIONS)[number]
export const MOTIONS = ['still', 'gentle', 'travel'] as const
export type Motion = (typeof MOTIONS)[number]
export const MOTION_NAMES: Record<Motion, string> = { still: 'Still', gentle: 'Gentle', travel: 'Travel' }

export interface Settings {
  readonly world: WorldId
  readonly minutes: Minutes
  readonly motion: Motion
  readonly sound: boolean
  readonly volume: number
  readonly kaleidoscope: Kaleidoscope
}

const KEY = 'innerspace.settings.2'

const travels = (id: WorldId): boolean => WORLDS.some((w) => w.id === id && w.travels)
/** The motion choices a world offers. Not every world has somewhere to go. */
export const motionsFor = (id: WorldId): readonly Motion[] => (travels(id) ? MOTIONS : MOTIONS.filter((m) => m !== 'travel'))
/** The motion in effect: a world with nowhere to go treats Travel as Gentle. */
export const motionIn = (s: Settings): Motion => (s.motion === 'travel' && !travels(s.world) ? 'gentle' : s.motion)

export const defaults = (reducedMotion: boolean): Settings => ({
  world: 'cosmos', minutes: 5, motion: reducedMotion ? 'still' : 'travel', sound: false, volume: 0.4, kaleidoscope: KALEIDOSCOPE,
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
    motion: MOTIONS.find((m) => m === r.motion) ?? fallback.motion,
    sound: typeof r.sound === 'boolean' ? r.sound : fallback.sound,
    volume: typeof r.volume === 'number' && r.volume >= 0 && r.volume <= 1 ? r.volume : fallback.volume,
    kaleidoscope: parseKaleidoscope(r.kaleidoscope),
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
