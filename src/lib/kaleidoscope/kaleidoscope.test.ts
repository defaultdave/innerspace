import { expect, it } from 'vitest'
import { READY, type SessionState } from '../session/session'
import { defaults, parseSettings } from '../settings/settings'
import { DEFAULT_LAYERS, KALEIDOSCOPE, SHELLS, ambienceFor, changeLayer, resetLayer, trackFor, type Kaleidoscope } from './kaleidoscope'
import { advance, newMotion, type MotionInput } from './motion'
import { PANEL, buttonAt, panelPage, type PanelState } from './panel'
import { playlistAddress } from './spotify'

const k = KALEIDOSCOPE, base = defaults(false)

it('keeps the shells apart and the inner one three times as fast as the outer', () => {
  SHELLS.forEach((s, i) => {
    const farthest = Math.hypot(s.radius + s.depth, s.radius * Math.tan(Math.PI / s.symmetry) * 1.06 * 1.2)
    expect(farthest).toBeLessThan(SHELLS[i + 1]?.radius ?? Infinity)
  })
  expect(SHELLS[0].travel / SHELLS[2].travel).toBeCloseTo(3)
})

it('changes and resets one layer without touching the others', () => {
  const all = changeLayer(changeLayer(k, 0, { transparency: 100 }), 1, { design: 'jade', turn: 'counterclockwise' })
  expect(all.layers[2]).toBe(k.layers[2])
  expect(resetLayer(all, 1).layers).toEqual([{ ...DEFAULT_LAYERS[0], transparency: 100 }, DEFAULT_LAYERS[1], DEFAULT_LAYERS[2]])
})

it.each([
  ['settings from before this world existed', undefined, k],
  ['the wrong shape', { layers: 'x', travel: 9 }, k],
  ['one bad field in one layer', { ...k, layers: [{ ...k.layers[0], speed: 99, transparency: 0 }, k.layers[1], null] }, changeLayer(k, 0, { transparency: 0 })],
  ['good settings', { ...k, travel: 2, music: 'none', ambience: 0 }, { ...k, travel: 2, music: 'none', ambience: 0 }],
])('reads %s', (_name, saved, expected) => {
  expect(parseSettings(JSON.stringify({ ...base, kaleidoscope: saved }), base).kaleidoscope).toEqual(expected)
})

it('pairs this world with Prism Rain, and keeps its rain when there is no music', () => {
  expect([trackFor('match'), ambienceFor('match')]).toEqual(['prism-rain', 'prism-rain'])
  expect([trackFor('none'), ambienceFor('none')]).toEqual([null, 'prism-rain'])
  expect(ambienceFor('starfall')).toBe('starfall')
})

const run = (m: ReturnType<typeof newMotion>, seconds: number, kaleidoscope: Kaleidoscope = k, more: Partial<MotionInput> = {}, fps = 72): void => {
  for (let i = 0; i < Math.round(seconds * fps); i++) advance(m, 1 / fps, { moving: true, settle: 1, kaleidoscope, ...more })
}
const metres = (m: ReturnType<typeof newMotion>, i: 0 | 1 | 2): number => m.shells[i].row * SHELLS[i].spacing + m.shells[i].offset

it('reaches cruising speed in three seconds and turns at the chosen rates and directions', () => {
  const m = newMotion(k)
  run(m, 3)
  const from = [metres(m, 0), m.shells[0].angle, m.shells[1].angle] as const
  run(m, 10)
  expect(metres(m, 0) - from[0]).toBeCloseTo(10.8, 1)
  expect(((m.shells[0].angle - from[1]) * 180) / Math.PI).toBeCloseTo(12.5, 1)
  expect(((m.shells[1].angle - from[2]) * 180) / Math.PI).toBeCloseTo(-18.5, 1)
})

it('covers the same ground at any frame rate', () => {
  const slow = newMotion(k), fast = newMotion(k)
  run(slow, 20, k, {}, 30)
  run(fast, 20, k, {}, 120)
  expect(metres(slow, 0)).toBeCloseTo(metres(fast, 0), 1)
  expect(slow.shells[1].angle).toBeCloseTo(fast.shells[1].angle, 2)
})

it('never jumps when direction, speed or a pause changes', () => {
  const m = newMotion(k)
  run(m, 6)
  const angle = m.shells[0].angle, at = metres(m, 0)
  advance(m, 1 / 72, { moving: true, settle: 1, kaleidoscope: { ...changeLayer(k, 0, { turn: 'clockwise', speed: 4 }), travel: 2 } })
  expect(Math.abs(m.shells[0].angle - angle)).toBeLessThan(0.002)
  expect(metres(m, 0) - at).toBeLessThan(0.02)
})

it('holds angles with rotation off while the forms keep moving, and holds everything when still or paused', () => {
  const off = { ...k, rotation: 'off' } as const, m = newMotion(off)
  run(m, 5, off)
  expect(m.shells.map((s) => s.angle)).toEqual([0, 0, 0])
  expect(m.time).toBeGreaterThan(4)
  run(m, 0.5, off, { moving: false })
  const held = structuredClone(m)
  run(m, 5, off, { moving: false })
  expect(m).toEqual(held)
})

const active: SessionState = { ...READY, phase: 'active' }
const pages: [string, PanelState][] = (['main', 'layers'] as const).flatMap((view) => (['active', 'paused', 'finished'] as const).map((phase): [string, PanelState] =>
  [`${view}, ${phase}`, { view, phase, layer: 1, settings: base }]))
it.each(pages)('lays out the panel without overlaps: %s', (_name, state) => {
  const { buttons } = panelPage(state)
  buttons.forEach((a, i) => {
    expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= PANEL.width && a.y + a.h <= PANEL.height).toBe(true)
    expect(Math.min(a.w, a.h)).toBeGreaterThanOrEqual(100)
    expect(buttonAt({ buttons, texts: [], clock: null }, a.x + a.w / 2, a.y + a.h / 2)).toBe(a)
    for (const b of buttons.slice(i + 1)) expect(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y).toBe(true)
  })
  expect(buttonAt({ buttons, texts: [], clock: null }, 1, 1)).toBeNull()
})

it('stops transparency and speed at their ends on the panel', () => {
  const settings = { ...base, kaleidoscope: changeLayer(k, 0, { transparency: 96, speed: 0.1 }) }
  const { buttons } = panelPage({ view: 'layers', phase: active.phase, layer: 0, settings })
  const layers = buttons.flatMap((b) => (b.action.type === 'change' && b.action.change.kaleidoscope && (b.text === '+' || b.text === '−') ? [b.action.change.kaleidoscope.layers[0]] : []))
  expect(layers.map((l) => [l.speed, l.transparency])).toEqual([[0, 96], [0.35, 96], [0.1, 86], [0.1, 100]])
})

const ID = '37i9dQZF1DX4sWSpwq3LiO'
it.each([
  [`https://open.spotify.com/playlist/${ID}?si=abc&pt=invite`, `https://open.spotify.com/playlist/${ID}`],
  [` https://open.spotify.com/intl-de/playlist/${ID}/ `, `https://open.spotify.com/playlist/${ID}`],
  [`spotify:playlist:${ID}`, `https://open.spotify.com/playlist/${ID}`],
  [`https://open.spotify.com.evil.example/playlist/${ID}`, null],
  [`https://open.spotify.com/track/${ID}`, null],
  ['javascript:alert(1)', null],
])('reads the playlist link %s', (pasted, address) => {
  expect(playlistAddress(pasted)).toBe(address)
})
