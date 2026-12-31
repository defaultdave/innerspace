import type { SessionPhase } from '../session/session'
import type { Settings } from '../settings/settings'
import {
  DESIGNS, DESIGN_NAMES, LAYER_NAMES, MAX_SPEED, MUSIC, MUSIC_NAMES, ROTATIONS, ROTATION_NAMES, TRAVEL_SPEEDS,
  changeLayer, resetLayer, reversed, step, type Kaleidoscope, type Layer, type LayerIndex,
} from './kaleidoscope'

/** The panel in VR, laid out in millimetres from its top left. Drawing, hover and selection all use these same boxes. */
export const PANEL = { width: 1380, height: 850 } as const

export type PanelAction =
  | { readonly type: 'pause' | 'resume' | 'end' | 'return' | 'hide' }
  | { readonly type: 'view'; readonly view: PanelView }
  | { readonly type: 'layer'; readonly layer: LayerIndex }
  | { readonly type: 'change'; readonly change: Partial<Settings> }
export type PanelView = 'main' | 'layers'

export interface Box { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
export interface PanelButton extends Box { readonly text: string; readonly look: 'plain' | 'primary' | 'on'; readonly action: PanelAction }
export interface PanelText extends Box { readonly text: string; readonly size: 'label' | 'value' | 'title' }
export interface PanelPage { readonly buttons: readonly PanelButton[]; readonly texts: readonly PanelText[]; readonly clock: Box | null }
export interface PanelState {
  readonly view: PanelView
  readonly layer: LayerIndex
  readonly phase: SessionPhase
  readonly settings: Settings
}

export const buttonAt = (page: PanelPage, x: number, y: number): PanelButton | null =>
  page.buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null

const EDGE = 40, GAP = 14, TALL = 104, WIDE = PANEL.width - EDGE * 2
const RIGHT = 720, HALF = PANEL.width - EDGE - RIGHT, LEFT = RIGHT - EDGE - 40
const rowY = (row: number): number => 188 + row * 164

export function panelPage({ view, layer, phase, settings }: PanelState): PanelPage {
  const buttons: PanelButton[] = [], texts: PanelText[] = []
  const k = settings.kaleidoscope, paused = phase === 'paused'
  const button = (box: Box, text: string, action: PanelAction, look: PanelButton['look'] = 'plain'): void => { buttons.push({ ...box, text, look, action }) }
  const set = (change: Partial<Settings>): PanelAction => ({ type: 'change', change })
  const tune = (kaleidoscope: Kaleidoscope): PanelAction => set({ kaleidoscope })

  if (phase !== 'active' && phase !== 'paused') {
    texts.push({ x: EDGE, y: 230, w: WIDE, h: 110, text: 'Your session is complete', size: 'title' })
    texts.push({ x: EDGE, y: 345, w: WIDE, h: 60, text: 'Stay as long as you like.', size: 'value' })
    button({ x: 470, y: 480, w: 440, h: 130 }, 'Return', { type: 'return' }, 'primary')
    return { buttons, texts, clock: null }
  }

  /** A caption over a run of equal buttons. */
  const choices = <T,>(x: number, w: number, row: number, label: string, options: readonly T[], name: (o: T) => string, on: (o: T) => boolean, act: (o: T) => PanelAction): void => {
    texts.push({ x, y: rowY(row) - 38, w, h: 34, text: label, size: 'label' })
    const each = (w - GAP * (options.length - 1)) / options.length
    options.forEach((o, i) => button({ x: x + i * (each + GAP), y: rowY(row), w: each, h: TALL }, name(o), act(o), on(o) ? 'on' : 'plain'))
  }
  /** A caption over a value with a button on each side. */
  const stepper = (x: number, w: number, row: number, label: string, value: string, down: PanelAction, up: PanelAction, signs: readonly [string, string] = ['−', '+']): void => {
    texts.push({ x, y: rowY(row) - 38, w, h: 34, text: label, size: 'label' })
    button({ x, y: rowY(row), w: 130, h: TALL }, signs[0], down)
    texts.push({ x: x + 130, y: rowY(row), w: w - 260, h: TALL, text: value, size: 'value' })
    button({ x: x + w - 130, y: rowY(row), w: 130, h: TALL }, signs[1], up)
  }
  const percent = (x: number): string => `${Math.round(x * 100)}%`
  const hide = (): void => button({ x: 1160, y: 32, w: 180, h: TALL }, 'Hide', { type: 'hide' })
  const pause = (box: Box): void => button(box, paused ? 'Resume' : 'Pause', { type: paused ? 'resume' : 'pause' }, 'primary')
  const mute = (box: Box): void => button(box, settings.sound ? 'Mute' : 'Unmute', set({ sound: !settings.sound }))
  const turning = (x: number, w: number, row: number): void =>
    choices(x, w, row, 'All rotation', ROTATIONS, (r) => ROTATION_NAMES[r], (r) => r === k.rotation, (rotation) => tune({ ...k, rotation }))

  if (view === 'main') {
    pause({ x: 520, y: 32, w: 300, h: TALL })
    button({ x: 840, y: 32, w: 300, h: TALL }, 'End Session', { type: 'end' })
    hide()
    const still = settings.motion === 'still'
    texts.push({ x: EDGE, y: rowY(0) - 38, w: 200, h: 34, text: settings.sound ? 'Sound is on' : 'Sound is off', size: 'label' })
    mute({ x: EDGE, y: rowY(0), w: 200, h: TALL })
    stepper(EDGE + 220, LEFT - 220, 0, 'Volume', percent(settings.volume), set({ volume: step(settings.volume, -0.1, 0, 1) }), set({ volume: step(settings.volume, 0.1, 0, 1) }))
    choices(RIGHT, HALF, 0, 'Motion', ['still', 'gentle'] as const, (m) => (m === 'still' ? 'Still' : 'Gentle'), (m) => (m === 'still') === still, (motion) => set({ motion }))
    choices(EDGE, LEFT, 1, 'Travel speed', TRAVEL_SPEEDS, (t) => `${t}×`, (t) => t === k.travel, (travel) => tune({ ...k, travel }))
    turning(RIGHT, HALF, 1)
    const at = MUSIC.indexOf(k.music), pick = (by: number): PanelAction => tune({ ...k, music: MUSIC[(at + by + MUSIC.length) % MUSIC.length] ?? 'match' })
    stepper(EDGE, LEFT, 2, 'Music', MUSIC_NAMES[k.music], pick(-1), pick(1), ['‹', '›'])
    stepper(RIGHT, HALF, 2, 'Ambience', percent(k.ambience), tune({ ...k, ambience: step(k.ambience, -0.1, 0, 1) }), tune({ ...k, ambience: step(k.ambience, 0.1, 0, 1) }))
    button({ x: EDGE, y: rowY(3), w: WIDE, h: TALL }, 'Layers', { type: 'view', view: 'layers' })
    return { buttons, texts, clock: { x: EDGE, y: 32, w: 460, h: TALL } }
  }

  const l = k.layers[layer], edit = (change: Partial<Layer>): PanelAction => tune(changeLayer(k, layer, change))
  button({ x: EDGE, y: 32, w: 180, h: TALL }, 'Back', { type: 'view', view: 'main' })
  LAYER_NAMES.forEach((name, i) => button({ x: 270 + i * 284, y: 32, w: 270, h: TALL }, name, { type: 'layer', layer: i as LayerIndex }, i === layer ? 'on' : 'plain'))
  hide()
  choices(EDGE, WIDE, 0, 'Design', DESIGNS, (d) => DESIGN_NAMES[d], (d) => d === l.design, (design) => edit({ design }))
  texts.push({ x: EDGE, y: rowY(1) - 38, w: LEFT, h: 34, text: 'Direction, press to reverse', size: 'label' })
  button({ x: EDGE, y: rowY(1), w: 370, h: TALL }, l.turn === 'clockwise' ? 'Clockwise' : 'Counterclockwise', edit({ turn: reversed(l) }))
  button({ x: EDGE + 384, y: rowY(1), w: LEFT - 384, h: TALL }, 'Reset Layer', tune(resetLayer(k, layer)))
  stepper(RIGHT, HALF, 1, 'Rotation speed', `${l.speed.toFixed(2)}°/s`, edit({ speed: step(l.speed, -0.25, 0, MAX_SPEED) }), edit({ speed: step(l.speed, 0.25, 0, MAX_SPEED) }))
  stepper(EDGE, LEFT, 2, 'Transparency', `${l.transparency}%`, edit({ transparency: step(l.transparency, -10, 0, 100) }), edit({ transparency: step(l.transparency, 10, 0, 100) }))
  turning(RIGHT, HALF, 2)
  pause({ x: EDGE, y: rowY(3), w: 424, h: TALL })
  mute({ x: EDGE + 438, y: rowY(3), w: 424, h: TALL })
  button({ x: EDGE + 876, y: rowY(3), w: 424, h: TALL }, 'End Session', { type: 'end' })
  return { buttons, texts, clock: null }
}
