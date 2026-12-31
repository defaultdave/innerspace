import { ambienceFor, trackFor, type Kaleidoscope, type Track } from '../lib/kaleidoscope/kaleidoscope'

/** Kaleidoscope's music and ambience: two bundled loops, mixed separately. */
export interface Mixer {
  /** Must be called from a click, which is when browsers allow sound. False when the browser refuses. */
  readonly unlock: () => Promise<boolean>
  /** `fade` is 1 in the session and eases to 0 as it ends. */
  readonly play: (mix: Pick<Kaleidoscope, 'music' | 'ambience'>, volume: number, fade: number) => void
  readonly stop: () => void
}

type Kind = 'music' | 'ambience'
/** Seconds. Every file repeats exactly after this long and carries a little extra at both ends, so the loop points can sit anywhere. */
const LOOP: Record<Kind, number> = { music: 56, ambience: 36 }
const LEAD = 0.5
const LEVEL: Record<Kind, number> = { music: 0.9, ambience: 0.75 }
const BRING_IN = 2, CHANGE = 0.8, SMOOTH = 0.15

interface Voice { readonly track: Track; readonly gain: GainNode; source: AudioBufferSourceNode | null }
interface Graph { readonly ctx: AudioContext; readonly out: GainNode; readonly buses: Record<Kind, GainNode>; readonly voices: Partial<Record<Kind, Voice>> }

export function createMixer(): Mixer {
  let graph: Graph | null = null
  let idle: ReturnType<typeof setTimeout> | undefined
  const refused = (error: unknown): false => { console.warn('Sound is unavailable', error); return false }

  const build = (): Graph => {
    const ctx = new AudioContext()
    const out = new GainNode(ctx, { gain: 0 })
    out.connect(ctx.destination)
    const bus = (): GainNode => { const g = new GainNode(ctx, { gain: 0 }); g.connect(out); return g }
    return { ctx, out, buses: { music: bus(), ambience: bus() }, voices: {} }
  }

  const drop = ({ ctx }: Graph, voice: Voice): void => {
    voice.gain.gain.setTargetAtTime(0, ctx.currentTime, CHANGE / 3)
    if (voice.source) { voice.source.onended = () => voice.gain.disconnect(); voice.source.stop(ctx.currentTime + CHANGE * 2) } else voice.gain.disconnect()
  }

  const load = async ({ ctx, voices }: Graph, kind: Kind, voice: Voice): Promise<void> => {
    const reply = await fetch(`/audio/${kind}-${voice.track}.m4a`)
    if (!reply.ok) throw new Error(`${kind} ${voice.track} did not load (${reply.status})`)
    const buffer = await ctx.decodeAudioData(await reply.arrayBuffer())
    // The person may have picked something else while this was loading.
    if (voices[kind] !== voice) return
    voice.source = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopStart: LEAD, loopEnd: LEAD + LOOP[kind] })
    voice.source.connect(voice.gain)
    voice.source.start(0, LEAD)
    voice.gain.gain.setTargetAtTime(1, ctx.currentTime, kind === 'music' ? BRING_IN : CHANGE)
  }

  const choose = (g: Graph, kind: Kind, track: Track | null): void => {
    const now = g.voices[kind]
    if ((now?.track ?? null) === track) return
    delete g.voices[kind]
    if (now) drop(g, now)
    if (!track) return
    const voice: Voice = { track, gain: new GainNode(g.ctx, { gain: 0 }), source: null }
    voice.gain.connect(g.buses[kind])
    g.voices[kind] = voice
    load(g, kind, voice).catch((error: unknown) => { if (g.voices[kind] === voice) delete g.voices[kind]; refused(error) })
  }

  return {
    async unlock() {
      try { graph ??= build(); await graph.ctx.resume(); return graph.ctx.state === 'running' } catch (error) { return refused(error) }
    },
    play({ music, ambience }, volume, fade) {
      if (!graph) return
      clearTimeout(idle)
      const { ctx, out, buses } = graph, t = ctx.currentTime
      ctx.resume().catch(refused)
      choose(graph, 'music', trackFor(music))
      choose(graph, 'ambience', ambience > 0 ? ambienceFor(music) : null)
      out.gain.setTargetAtTime(volume * fade, t, SMOOTH)
      buses.music.gain.setTargetAtTime(LEVEL.music, t, SMOOTH)
      buses.ambience.gain.setTargetAtTime(LEVEL.ambience * ambience, t, SMOOTH)
    },
    stop() {
      if (!graph) return
      const { ctx, out } = graph
      out.gain.cancelScheduledValues(ctx.currentTime)
      out.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
      clearTimeout(idle)
      // Suspending holds the loops where they are, so Resume carries on from the same note.
      idle = setTimeout(() => { ctx.suspend().catch(refused) }, 200)
    },
  }
}
