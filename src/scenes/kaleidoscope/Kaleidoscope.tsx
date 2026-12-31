import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Group } from 'three'
import { session } from '../../app/session'
import { advance, newMotion } from '../../lib/kaleidoscope/motion'
import { presenceOf } from '../../lib/session/session'
import { smooth } from '../shared'
import type { WorldProps } from '../contract'
import { VrPanel } from './VrPanel'
import { rememberRun, type Run } from './lastRun'
import { LEAST_RANGE, RANGE, Tunnel, type Quality } from './tunnel'

const EYE_HEIGHT = 1.2
const SETTLE_MS = 8_000
/** Frames a second below which a headset is not keeping up, and how long to watch before acting. */
const TOO_SLOW = 62, WATCH_SECONDS = 3

export default function Kaleidoscope({ settings, onSettings, shaping }: WorldProps) {
  const gl = useThree((s) => s.gl)
  const { kaleidoscope } = settings
  const tunnel = useMemo(() => new Tunnel(), [])
  const place = useRef<Group>(null)
  const motion = useRef(newMotion(kaleidoscope))
  const drawing = useRef({ quality: null as Quality | null, range: 0, goal: 0, presence: 0.3, watched: 0, frames: 0 })
  const run = useRef({ seconds: 0, frames: 0, slowest: 0 })
  useEffect(() => () => tunnel.dispose(), [tunnel])

  // Changes show at once, also while paused, because they only touch what is drawn and never the motion so far.
  useEffect(() => { const q = drawing.current.quality; if (q) tunnel.show(kaleidoscope.layers, q) }, [tunnel, kaleidoscope.layers])

  // A new session starts from rest. Whatever the headset did to the tunnel's place is undone when it ends.
  useEffect(() => {
    let before = session.getState().phase
    return session.subscribe(() => {
      const { phase, mode } = session.getState(), was = before
      if (phase === was) return
      before = phase
      if (phase === 'active' && was !== 'paused') { motion.current = newMotion(kaleidoscope); run.current = { seconds: 0, frames: 0, slowest: 0 } }
      if ((phase === 'finished' || phase === 'exited') && run.current.frames > 0) {
        const d = drawing.current, r: Run = { where: mode === 'vr' ? 'VR' : 'preview', detail: d.quality ?? 'light', range: d.goal, ...run.current }
        rememberRun(r)
      }
    })
  }, [kaleidoscope])
  useEffect(() => {
    const back = (): void => { place.current?.position.set(0, EYE_HEIGHT, 0); place.current?.quaternion.identity() }
    gl.xr.addEventListener('sessionend', back)
    return () => gl.xr.removeEventListener('sessionend', back)
  }, [gl])

  useFrame((_, delta) => {
    const d = drawing.current, s = session.getState(), inVr = gl.xr.isPresenting
    const quality: Quality = kaleidoscope.detail !== 'auto' ? kaleidoscope.detail : inVr || matchMedia('(pointer: coarse)').matches ? 'light' : 'rich'
    if (quality !== d.quality) {
      d.quality = quality
      d.goal = d.range = RANGE[quality]
      tunnel.show(kaleidoscope.layers, quality)
    }
    const active = s.phase === 'active'
    if (active && delta < 1) {
      const r = run.current
      r.seconds += delta; r.frames += 1; r.slowest = Math.max(r.slowest, delta)
      if (inVr) {
        d.watched += delta; d.frames += 1
        if (d.watched > WATCH_SECONDS) {
          // Too slow for the headset: see a little less far. It shortens smoothly, so nothing disappears suddenly.
          if (d.frames / d.watched < TOO_SLOW) d.goal = Math.max(LEAST_RANGE, d.goal - 4)
          d.watched = d.frames = 0
        }
      }
    }
    d.range += (d.goal - d.range) * Math.min(1, delta * 0.8)

    const dt = Math.min(delta, 0.1)
    const ending = active ? smooth((s.durationMs - s.elapsedMs) / SETTLE_MS) : 1
    advance(motion.current, dt, { moving: (active || shaping) && settings.motion !== 'still', settle: ending, kaleidoscope })
    d.presence += ((shaping ? 1 : presenceOf(s)) - d.presence) * Math.min(1, dt * 2.5)
    tunnel.place(motion.current, d.range, d.presence)
  }, -1)

  return (
    <>
      <group ref={place} position={[0, EYE_HEIGHT, 0]}><primitive object={tunnel.object} dispose={null} /></group>
      <VrPanel settings={settings} onSettings={onSettings} tunnel={place} />
    </>
  )
}
