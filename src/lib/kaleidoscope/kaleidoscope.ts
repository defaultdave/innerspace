/** What a person can change about the Kaleidoscope tunnel, and the fixed shape of its three shells. */
export const DESIGNS = ['rose', 'teal', 'gold', 'jade', 'violet'] as const
export type Design = (typeof DESIGNS)[number]
export const DESIGN_NAMES: Record<Design, string> = {
  rose: 'Rose petals', teal: 'Teal diamonds', gold: 'Gold ribbons', jade: 'Jade fans', violet: 'Violet stars',
}

export type Turn = 'clockwise' | 'counterclockwise'
export interface Layer {
  readonly design: Design
  /** As seen looking forward along the tunnel. */
  readonly turn: Turn
  /** Degrees a second before the global rotation setting is applied. */
  readonly speed: number
  /** Percent. 0 is opaque and 100 hides the layer. */
  readonly transparency: number
}
export const LAYER_NAMES = ['Inner', 'Middle', 'Outer'] as const
export type LayerIndex = 0 | 1 | 2
export type Layers = readonly [Layer, Layer, Layer]

/** One unit is one metre. These belong to the shell, so they stay put when its design changes. */
export interface Shell {
  readonly symmetry: number
  readonly radius: number
  /** How far forms may reach outward from the radius. Bands never overlap, so nearer shells are always nearer. */
  readonly depth: number
  readonly length: number
  readonly spacing: number
  readonly travel: number
}
export const SHELLS: readonly [Shell, Shell, Shell] = [
  { symmetry: 8, radius: 2.55, depth: 1.3, length: 4.65, spacing: 5.8, travel: 1.08 },
  { symmetry: 12, radius: 4.12, depth: 1.7, length: 6.25, spacing: 6.4, travel: 0.68 },
  { symmetry: 16, radius: 6.1, depth: 2.2, length: 8.4, spacing: 7.6, travel: 0.36 },
]
export const DEFAULT_LAYERS: Layers = [
  { design: 'rose', turn: 'counterclockwise', speed: 1.25, transparency: 36 },
  { design: 'teal', turn: 'clockwise', speed: 1.85, transparency: 23 },
  { design: 'gold', turn: 'counterclockwise', speed: 0.78, transparency: 9 },
]

export const TRAVEL_SPEEDS = [0.5, 1, 1.5, 2] as const
export type TravelSpeed = (typeof TRAVEL_SPEEDS)[number]
export const ROTATIONS = ['off', 'slow', 'moderate'] as const
export type Rotation = (typeof ROTATIONS)[number]
export const ROTATION_NAMES: Record<Rotation, string> = { off: 'Off', slow: 'Slow', moderate: 'Moderate' }
export const ROTATION_FACTOR: Record<Rotation, number> = { off: 0, slow: 1, moderate: 2 }

export const TRACKS = ['starfall', 'glass-garden', 'morning-walk', 'prism-rain'] as const
export type Track = (typeof TRACKS)[number]
export const MUSIC = ['match', ...TRACKS, 'none'] as const
export type Music = (typeof MUSIC)[number]
export const MUSIC_NAMES: Record<Music, string> = {
  match: 'Match World', starfall: 'Starfall', 'glass-garden': 'Glass Garden', 'morning-walk': 'Morning Walk', 'prism-rain': 'Prism Rain', none: 'No Music',
}
/** Kaleidoscope's own pairing. The ambience follows the music, and with no music it is this world's. */
export const WORLD_TRACK: Track = 'prism-rain'
export const trackFor = (music: Music): Track | null => (music === 'none' ? null : music === 'match' ? WORLD_TRACK : music)
export const ambienceFor = (music: Music): Track => trackFor(music) ?? WORLD_TRACK

export const DETAILS = ['auto', 'rich', 'light'] as const
export type Detail = (typeof DETAILS)[number]
export const DETAIL_NAMES: Record<Detail, string> = { auto: 'Automatic', rich: 'Rich', light: 'Light' }

export interface Kaleidoscope {
  readonly layers: Layers
  readonly travel: TravelSpeed
  readonly rotation: Rotation
  readonly music: Music
  /** 0 to 1. */
  readonly ambience: number
  readonly detail: Detail
}
export const KALEIDOSCOPE: Kaleidoscope = {
  layers: DEFAULT_LAYERS, travel: 1, rotation: 'slow', music: 'match', ambience: 0.5, detail: 'auto',
}

export const MAX_SPEED = 4
export const clamp = (x: number, low: number, high: number): number => Math.min(high, Math.max(low, x))
/** Moves by a step and lands on tidy numbers, so 0.1 + 0.2 never shows up on a label. */
export const step = (x: number, by: number, low: number, high: number): number => clamp(Math.round((x + by) * 1000) / 1000, low, high)

export function changeLayer(k: Kaleidoscope, index: LayerIndex, change: Partial<Layer>): Kaleidoscope {
  const [a, b, c] = k.layers
  const put = (l: Layer, i: number): Layer => (i === index ? { ...l, ...change } : l)
  return { ...k, layers: [put(a, 0), put(b, 1), put(c, 2)] }
}
export const resetLayer = (k: Kaleidoscope, index: LayerIndex): Kaleidoscope => changeLayer(k, index, DEFAULT_LAYERS[index])
export const reversed = (l: Layer): Turn => (l.turn === 'clockwise' ? 'counterclockwise' : 'clockwise')

const isRecord = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null
const within = (x: unknown, low: number, high: number, fallback: number): number =>
  (typeof x === 'number' && x >= low && x <= high ? x : fallback)

function parseLayer(raw: unknown, fallback: Layer): Layer {
  if (!isRecord(raw)) return fallback
  return {
    design: DESIGNS.find((d) => d === raw.design) ?? fallback.design,
    turn: raw.turn === 'clockwise' || raw.turn === 'counterclockwise' ? raw.turn : fallback.turn,
    speed: within(raw.speed, 0, MAX_SPEED, fallback.speed),
    transparency: within(raw.transparency, 0, 100, fallback.transparency),
  }
}

/** Saved values are untrusted: each one is checked, and anything odd falls back to its default. */
export function parseKaleidoscope(raw: unknown): Kaleidoscope {
  const r = isRecord(raw) ? raw : {}, d = KALEIDOSCOPE
  const layers: readonly unknown[] = Array.isArray(r.layers) ? r.layers : []
  return {
    layers: [parseLayer(layers[0], d.layers[0]), parseLayer(layers[1], d.layers[1]), parseLayer(layers[2], d.layers[2])],
    travel: TRAVEL_SPEEDS.find((x) => x === r.travel) ?? d.travel,
    rotation: ROTATIONS.find((x) => x === r.rotation) ?? d.rotation,
    music: MUSIC.find((x) => x === r.music) ?? d.music,
    ambience: within(r.ambience, 0, 1, d.ambience),
    detail: DETAILS.find((x) => x === r.detail) ?? d.detail,
  }
}
