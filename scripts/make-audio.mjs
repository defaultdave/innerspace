// Makes Kaleidoscope's music and ambience from nothing but arithmetic: no samples and no recordings.
// Run `pnpm audio` (needs ffmpeg). The same code always gives the same sound.
//
// Every loop is written into a ring, so a note near the end rings on into the beginning. Reverb and filters run round the
// ring twice and keep the second lap, by which time they have settled. The loop therefore has no seam to hide. Files carry
// half a second extra at each end, which absorbs the small offset the encoder adds.
import { Buffer } from 'node:buffer'
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'

const RATE = 48_000, TAU = Math.PI * 2, LEAD = 0.5
const MUSIC_SECONDS = 56, AMBIENCE_SECONDS = 36

const random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)
const smooth = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }
const ring = (seconds) => { const n = Math.round(seconds * RATE); return { n, l: new Float32Array(n), r: new Float32Array(n) } }

/** Adds a mono sound to a ring. pan runs from -1 (left) to 1 (right). */
function add(to, at, seconds, pan, level, sound) {
  const start = Math.round(at * RATE), count = Math.round(seconds * RATE)
  const left = level * Math.cos((pan + 1) * Math.PI / 4), right = level * Math.sin((pan + 1) * Math.PI / 4)
  for (let i = 0; i < count; i++) {
    const v = sound(i / RATE), k = (((start + i) % to.n) + to.n) % to.n
    to.l[k] += v * left; to.r[k] += v * right
  }
}

/** A struck or plucked string or bar: partials that each fade at their own pace. */
function strike(to, at, midi, level, pan, { partials, attack = 0.004, seconds }) {
  const f = hz(midi)
  for (const [ratio, amount, fade] of partials) {
    if (f * ratio > 11_000) continue
    const w = TAU * f * ratio, length = Math.min(seconds, 6.5 / fade)
    add(to, at, length, pan, level * amount, (t) => Math.sin(w * t) * Math.exp(-t * fade) * Math.min(1, t / attack) * smooth((length - t) / 0.05))
  }
}
const string = (count, position, slope, fade, fadeMore, stiffness) => Array.from({ length: count }, (_, i) => {
  const n = i + 1
  return [n * Math.sqrt(1 + stiffness * n * n), Math.sin(Math.PI * n * position) / n ** slope, fade + fadeMore * n]
})
const HARP = { partials: string(9, 0.4, 1.35, 0.9, 0.42, 0.0001), attack: 0.006, seconds: 6 }
const GUITAR = { partials: string(14, 0.21, 1.15, 1.0, 0.45, 0.00008), attack: 0.003, seconds: 5 }
const PIANO = { partials: string(9, 0.12, 0.75, 0.55, 0.5, 0.0004).map(([a, b, c]) => [a, b * 0.8, c]), attack: 0.012, seconds: 7 }
const VIBES = { partials: [[1, 1, 0.62], [4, 0.18, 2.2], [10, 0.035, 7]], attack: 0.008, seconds: 8 }
const GLASS = { partials: [[1, 1, 0.42], [2.32, 0.3, 0.8], [4.25, 0.12, 1.5], [6.63, 0.045, 2.8]], attack: 0.03, seconds: 10 }
const STAR = { partials: [[1, 1, 0.7], [2, 0.16, 1.4], [3.01, 0.05, 2.4]], attack: 0.05, seconds: 8 }

/** A held chord tone with a slow swell, a little wider than one voice. */
function pad(to, at, seconds, midi, level, { bright = 1.6, attack = 3.2, release = 4.5, drift = 0.0014, count = 7 }, chance) {
  const f = hz(midi)
  for (const side of [-1, 1]) for (let n = 1; n <= count; n++) {
    if (f * n > 5_000) break
    const w = TAU * f * n * (1 + side * drift * (0.6 + chance() * 0.8)), p = chance() * TAU, sway = 0.05 + chance() * 0.09, q = chance() * TAU
    add(to, at, seconds + release, side * 0.7, level / n ** bright, (t) => Math.sin(w * t + p) * (0.8 + 0.2 * Math.sin(TAU * sway * t + q)) * smooth(t / attack) * smooth((seconds + release - t) / release))
  }
}

/** Runs a filter round the ring twice and keeps the settled lap. */
function settle(data, make) {
  const f = make(), out = new Float32Array(data.length)
  for (let lap = 0; lap < 2; lap++) for (let i = 0; i < data.length; i++) out[i] = f(data[i], i)
  return out
}
/** A state variable filter whose centre may move. Returns low, band or high. */
const filter = (kind, centre, q = 0.7) => () => {
  let low = 0, band = 0
  return (x, i) => {
    const g = Math.tan(Math.PI * Math.min(0.45, (typeof centre === 'function' ? centre(i / RATE) : centre) / RATE)), k = 1 / q
    const high = (x - low - (g + k) * band) / (1 + g * (g + k)), b = g * high + band, l = g * b + low
    band = g * high + b; low = g * b + l
    return kind === 'low' ? l : kind === 'band' ? b * k : high
  }
}
const COMBS = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116], PASSES = [225, 556, 441, 341]
/** A plain Schroeder reverb, tuned long and soft. */
function reverb(to, wet, { feedback = 0.86, damp = 0.35 } = {}) {
  const input = Float32Array.from(to.l, (v, i) => (v + to.r[i]) * 0.5)
  const side = (spread) => settle(input, () => {
    const scale = RATE / 44_100
    const combs = COMBS.map((c) => ({ data: new Float32Array(Math.round((c + spread) * scale)), at: 0, held: 0 }))
    const passes = PASSES.map((c) => ({ data: new Float32Array(Math.round((c + spread) * scale)), at: 0 }))
    return (x) => {
      let sum = 0
      for (const c of combs) {
        const y = c.data[c.at]
        c.held = y * (1 - damp) + c.held * damp
        c.data[c.at] = x + c.held * feedback
        c.at = (c.at + 1) % c.data.length
        sum += y
      }
      sum *= 0.125
      for (const p of passes) {
        const y = p.data[p.at]
        p.data[p.at] = sum + y * 0.5
        p.at = (p.at + 1) % p.data.length
        sum = y - sum
      }
      return sum
    }
  })
  const l = side(0), r = side(23)
  for (let i = 0; i < to.n; i++) { to.l[i] += l[i] * wet; to.r[i] += r[i] * wet }
}

function noise(to, seed, level, chain, swell = () => 1) {
  for (const side of ['l', 'r']) {
    const chance = random(seed + (side === 'r' ? 7919 : 0))
    let data = Float32Array.from({ length: to.n }, () => chance() * 2 - 1)
    for (const make of chain) data = settle(data, make)
    for (let i = 0; i < to.n; i++) to[side][i] += data[i] * level * swell(i / RATE, side)
  }
}
/** A slow wave that fits the loop a whole number of times, so it meets itself at the seam. */
const wave = (seconds, times, phase = 0) => (t) => 0.5 + 0.5 * Math.sin((TAU * times * t) / seconds + phase)

const music = {
  'prism-rain'() {
    const out = ring(MUSIC_SECONDS), chance = random(11)
    // Seven chords of eight seconds.
    const chords = [[50, 57, 61, 64, 66, 69], [47, 54, 57, 61, 62, 66], [43, 50, 54, 57, 59, 66], [45, 52, 57, 59, 61, 64], [42, 49, 57, 59, 61, 66], [43, 50, 57, 59, 62, 66], [45, 52, 55, 59, 62, 64]]
    const climb = [0, 2, 3, 4, 5, 4, 3, 5, 1, 3, 4, 5, 3, 4, 2, 3]
    const tune = [[2, 78], [5, 76], [10, 73], [14, 74], [18, 78], [21.5, 81], [26, 76], [29, 73], [34, 69], [37.5, 73], [42, 74], [45, 78], [50, 76], [53, 71]]
    chords.forEach((chord, c) => {
      const at = c * 8
      chord.slice(0, 4).forEach((m) => pad(out, at, 6.5, m, 0.05, { bright: 2.1 }, chance))
      climb.forEach((step, i) => {
        if (chance() < 0.14) return
        const up = i % 8 > 4 ? 12 : 0
        strike(out, at + i * 0.5 + chance() * 0.018, chord[step] + up, 0.16 + 0.07 * chance() + (i % 8 === 0 ? 0.05 : 0), Math.sin(i * 0.8 + c) * 0.55, HARP)
      })
    })
    tune.forEach(([at, m], i) => strike(out, at + 0.02, m, 0.15, i % 2 ? 0.3 : -0.3, VIBES))
    reverb(out, 0.95)
    return out
  },
  starfall() {
    const out = ring(MUSIC_SECONDS), chance = random(23)
    const chords = [[38, 45, 52, 57, 61, 66], [35, 47, 54, 57, 62, 64], [31, 43, 50, 57, 59, 66], [33, 45, 52, 55, 59, 64]]
    chords.forEach((chord, c) => {
      chord.forEach((m, i) => pad(out, c * 14 + i * 0.7, 11, m, i === 0 ? 0.11 : 0.075, { bright: 1.55, attack: 5, release: 6.5, drift: 0.0022, count: 9 }, chance))
      for (let i = 0; i < 7; i++) strike(out, c * 14 + 1 + i * 1.8 + chance() * 0.8, chord[2 + Math.floor(chance() * 4)] + 24, 0.022 + chance() * 0.022, chance() * 1.6 - 0.8, STAR)
    })
    reverb(out, 1.5, { feedback: 0.9, damp: 0.45 })
    return out
  },
  'glass-garden'() {
    const out = ring(MUSIC_SECONDS), chance = random(37)
    // Eight breaths of seven seconds: a low bowed fifth, an inner voice, and glass above it.
    const breaths = [[41, 48, 60, 67], [41, 48, 57, 64], [38, 45, 57, 65], [38, 45, 60, 64], [46, 53, 57, 62], [46, 53, 60, 65], [36, 43, 55, 64], [36, 43, 58, 62]]
    breaths.forEach((chord, b) => {
      const at = b * 7
      chord.forEach((m, i) => pad(out, at + i * 0.4, 5.2, m, i < 2 ? 0.08 : 0.055, { bright: i < 2 ? 1.5 : 2.3, attack: 2.4, release: 3.4, drift: 0.0008, count: 8 }, chance))
      const bells = [chord[3] + 12, chord[2] + 12, chord[3] + 19]
      bells.forEach((m, i) => { if (i < 2 || b % 2 === 0) strike(out, at + 1.2 + i * 1.9 + chance() * 0.25, m, 0.085 - i * 0.015, [-0.5, 0.45, 0][i], GLASS) })
    })
    reverb(out, 1.35, { feedback: 0.9, damp: 0.28 })
    return out
  },
  'morning-walk'() {
    const out = ring(MUSIC_SECONDS), chance = random(51)
    // Sixteen bars of three and a half seconds.
    const G = [43, 50, 55, 59, 62, 67], C = [48, 52, 55, 60, 64, 67], E = [40, 47, 55, 59, 64, 67], D = [38, 50, 57, 62, 66, 69], A = [45, 52, 57, 60, 64, 67]
    const bars = [G, G, C, C, E, E, C, D, G, G, A, C, E, D, C, D]
    const picking = [0, 3, 2, 4, 1, 3, 5, 4], beat = 3.5 / 8
    const tune = [[0, 74], [2, 71], [3, 67], [8, 67], [10, 72], [11, 71], [16, 71], [18, 74], [19, 76], [24, 74], [28, 69], [32, 74], [34, 79], [35, 78], [40, 76], [42, 72], [48, 71], [51, 74], [56, 72], [59, 69]]
    bars.forEach((chord, b) => {
      picking.forEach((s, i) => {
        if (i && chance() < 0.08) return
        strike(out, b * 3.5 + i * beat + chance() * 0.014, chord[s], (i === 0 ? 0.26 : 0.16) + chance() * 0.05, -0.25, GUITAR)
      })
      if (b % 2 === 0) chord.slice(2, 5).forEach((m) => pad(out, b * 3.5, 5, m, 0.016, { bright: 2.4 }, chance))
    })
    tune.forEach(([at, m]) => strike(out, at * beat * 2 + 0.01 + chance() * 0.02, m, 0.2, 0.28, PIANO))
    reverb(out, 0.5, { feedback: 0.8, damp: 0.4 })
    return out
  },
}

const S = AMBIENCE_SECONDS
const ambience = {
  'prism-rain'() {
    const out = ring(S), chance = random(101)
    noise(out, 1, 0.05, [filter('high', 1800), filter('low', 7500)], (t) => 0.75 + 0.25 * wave(S, 3)(t))
    noise(out, 2, 0.2, [filter('low', 260), filter('high', 60)], (t) => 0.7 + 0.3 * wave(S, 2, 1)(t))
    // Many tiny taps, and now and then a rounder one where a drop meets the pane.
    for (let i = 0; i < 2300; i++) {
      const f = 1600 + chance() ** 2 * 5200, fade = 160 + chance() * 420
      add(out, chance() * S, 0.03, chance() * 1.8 - 0.9, 0.012 + 0.05 * chance() ** 4, (t) => Math.sin(TAU * f * t) * Math.exp(-t * fade) * Math.min(1, t / 0.0007))
    }
    for (let i = 0; i < 120; i++) {
      const f = 520 + chance() * 900, fade = 55 + chance() * 60
      add(out, chance() * S, 0.1, chance() * 1.6 - 0.8, 0.012 + 0.03 * chance() ** 2, (t) => (Math.sin(TAU * f * t) + 0.4 * Math.sin(TAU * f * 2.7 * t)) * Math.exp(-t * fade) * Math.min(1, t / 0.0015))
    }
    reverb(out, 0.3, { feedback: 0.7, damp: 0.5 })
    return out
  },
  starfall() {
    const out = ring(S), a = wave(S, 2), b = wave(S, 3, 2), c = wave(S, 1, 4)
    noise(out, 11, 1, [filter('band', (t) => 170 + 240 * a(t), 1.6), filter('low', 900)], (t, side) => 0.25 + 0.75 * (side === 'l' ? a(t) : c(t)))
    noise(out, 12, 0.4, [filter('band', (t) => 520 + 520 * b(t), 3.2)], (t, side) => 0.1 + 0.9 * (side === 'l' ? b(t) * c(t) : b(t) * a(t)))
    noise(out, 13, 0.9, [filter('low', 95)])
    reverb(out, 0.8, { feedback: 0.88, damp: 0.5 })
    return out
  },
  'glass-garden'() {
    const out = ring(S), chance = random(131)
    noise(out, 21, 0.03, [filter('band', 900, 0.8)], (t) => 0.5 + 0.5 * wave(S, 4)(t))
    // A trickle is hundreds of small bubbles, each rising in pitch as it closes.
    const bubble = (at, f, rise, seconds, level, pan) => add(out, at, seconds, pan, level, (t) => Math.sin(TAU * (f * t + 0.5 * f * rise * t * t)) * Math.exp((-t * 5) / seconds) * Math.min(1, t / 0.003))
    for (let i = 0; i < 700; i++) bubble(chance() * S, 420 + chance() * 1300, 3 + chance() * 7, 0.03 + chance() * 0.06, 0.012 + 0.03 * chance() ** 2, chance() * 0.9 - 0.7)
    for (let i = 0; i < 20; i++) bubble((i + 0.15 + chance() * 0.7) * (S / 20), 560 + chance() * 620, 2.4, 0.13, 0.09 + chance() * 0.09, chance() * 1.6 - 0.8)
    reverb(out, 1.3, { feedback: 0.9, damp: 0.22 })
    return out
  },
  'morning-walk'() {
    const out = ring(S), chance = random(151), a = wave(S, 2), b = wave(S, 3, 1.4)
    noise(out, 31, 0.32, [filter('band', (t) => 380 + 260 * a(t), 0.7), filter('low', 2200)], (t, side) => 0.3 + 0.7 * (side === 'l' ? a(t) : b(t)))
    noise(out, 32, 0.035, [filter('high', 3000), filter('low', 8000)], (t) => 0.15 + 0.85 * a(t) * b(t))
    const birds = ring(S)
    for (let i = 0; i < 9; i++) {
      const at = (i + chance() * 0.6) * (S / 9), pan = chance() * 1.7 - 0.85, base = 2500 + chance() * 1500, notes = 2 + Math.floor(chance() * 4), level = 0.02 + chance() * 0.02
      for (let n = 0; n < notes; n++) {
        const length = 0.09 + chance() * 0.1, from = base * (0.92 + chance() * 0.25), bend = (chance() - 0.4) * 900
        add(birds, at + n * (0.17 + chance() * 0.06), length, pan, level, (t) => Math.sin(TAU * (from * t + 0.5 * (bend / length) * t * t) + 1.2 * Math.sin(TAU * 26 * t)) * Math.sin((Math.PI * t) / length) ** 1.5)
      }
    }
    reverb(birds, 1.4, { feedback: 0.84, damp: 0.5 })
    for (let i = 0; i < out.n; i++) { out.l[i] += birds.l[i]; out.r[i] += birds.r[i] }
    return out
  },
}

/** Brings a loop to a set loudness without letting any peak through the ceiling. */
function level(sound, target) {
  let sum = 0, peak = 0
  for (const data of [sound.l, sound.r]) for (const v of data) { sum += v * v; peak = Math.max(peak, Math.abs(v)) }
  const gain = Math.min(target / Math.sqrt(sum / (sound.n * 2)), 0.7 / peak)
  for (const data of [sound.l, sound.r]) for (let i = 0; i < data.length; i++) data[i] *= gain
}

function wav({ l, r, n }) {
  const lead = Math.round(LEAD * RATE), frames = n + lead * 2, data = Buffer.alloc(44 + frames * 4)
  data.write('RIFF', 0); data.writeUInt32LE(36 + frames * 4, 4); data.write('WAVEfmt ', 8)
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(2, 22); data.writeUInt32LE(RATE, 24)
  data.writeUInt32LE(RATE * 4, 28); data.writeUInt16LE(4, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(frames * 4, 40)
  for (let i = 0; i < frames; i++) {
    const k = (((i - lead) % n) + n) % n
    data.writeInt16LE(Math.round(l[k] * 32767), 44 + i * 4); data.writeInt16LE(Math.round(r[k] * 32767), 46 + i * 4)
  }
  return data
}

mkdirSync('public/audio', { recursive: true })
const only = process.argv[2]
for (const [kind, set, target, rate] of [['music', music, 0.085, '128k'], ['ambience', ambience, 0.05, '96k']]) {
  for (const [name, make] of Object.entries(set)) {
    if (only && only !== `${kind}-${name}`) continue
    const sound = make(), raw = join(tmpdir(), `${kind}-${name}.wav`)
    level(sound, target)
    writeFileSync(raw, wav(sound))
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:a', 'aac', '-b:a', rate, '-movflags', '+faststart', '-map_metadata', '-1', `public/audio/${kind}-${name}.m4a`])
    rmSync(raw)
    process.stdout.write(`${kind}-${name}\n`)
  }
}
