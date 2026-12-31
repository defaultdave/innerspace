import type { WorldId } from '../lib/worlds/worlds'

/** Kaleidoscope has its own music and ambience, in mixer.ts. */
type WindyWorld = Exclude<WorldId, 'kaleidoscope'>

/** Soft wind made in code: filtered noise with a very slow swell. No files, no music. */
export interface Ambience {
  /** Must be called from a click, which is when browsers allow sound. False when the browser refuses. */
  readonly unlock: () => Promise<boolean>
  readonly play: (world: WindyWorld, volume: number) => void
  readonly stop: () => void
}

const TONE: Record<WindyWorld, readonly [low: number, high: number, level: number]> = {
  cosmos: [40, 210, 0.9], abstract: [70, 340, 0.6], 'happy-path': [160, 760, 0.38],
}

interface Graph { readonly ctx: AudioContext; readonly out: GainNode; readonly lowCut: BiquadFilterNode; readonly highCut: BiquadFilterNode }

function build(): Graph {
  const ctx = new AudioContext()
  const buffer = ctx.createBuffer(2, ctx.sampleRate * 12, ctx.sampleRate), fade = ctx.sampleRate
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    let brown = 0
    for (let i = 0; i < data.length; i++) { brown = (brown + 0.02 * (Math.random() * 2 - 1)) / 1.02; data[i] = brown * 3.2 }
    // Blend the tail into the first second, which the loop then skips, so there is no seam.
    for (let i = 0; i < fade; i++) { const k = i / fade, tail = data.length - fade + i; data[tail] = (data[tail] ?? 0) * (1 - k) + (data[i] ?? 0) * k }
  }
  const source = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: 1, loopEnd: 12 })
  const lowCut = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 60 })
  const highCut = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 300, Q: 0.3 })
  const swell = new GainNode(ctx, { gain: 0.8 }), out = new GainNode(ctx, { gain: 0 })
  const lfo = new OscillatorNode(ctx, { frequency: 0.05 })
  lfo.connect(new GainNode(ctx, { gain: 0.18 })).connect(swell.gain)
  source.connect(lowCut).connect(highCut).connect(swell).connect(out).connect(ctx.destination)
  source.start()
  lfo.start()
  return { ctx, out, lowCut, highCut }
}

export function createAmbience(): Ambience {
  let graph: Graph | null = null
  let idle: ReturnType<typeof setTimeout> | undefined
  const refused = (error: unknown): false => { console.warn('Sound is unavailable', error); return false }
  return {
    async unlock() {
      try { graph ??= build(); await graph.ctx.resume(); return graph.ctx.state === 'running' } catch (error) { return refused(error) }
    },
    play(world, volume) {
      if (!graph) return
      const { ctx, out, lowCut, highCut } = graph
      clearTimeout(idle)
      ctx.resume().catch(refused)
      const [low, high, level] = TONE[world], t = ctx.currentTime
      lowCut.frequency.setTargetAtTime(low, t, 0.3)
      highCut.frequency.setTargetAtTime(high, t, 0.3)
      out.gain.setTargetAtTime(volume * level, t, 0.7)
    },
    stop() {
      if (!graph) return
      const { ctx, out } = graph
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
      clearTimeout(idle)
      idle = setTimeout(() => { ctx.suspend().catch(refused) }, 700)
    },
  }
}
