import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { XR } from '@react-three/xr'
import { Suspense, lazy, useEffect, useRef, type ComponentType, type LazyExoticComponent, type RefObject } from 'react'
import { LinearToneMapping } from 'three'
import { session } from '../app/session'
import { paceOf, presenceOf } from '../lib/session/session'
import { motionIn, type Motion, type Settings } from '../lib/settings/settings'
import type { WorldId } from '../lib/worlds/worlds'
import { VrTray } from '../xr/VrTray'
import { xr } from '../xr/store'
import { LookAround } from './LookAround'
import type { SceneClock, WorldProps } from './contract'

const SCENES: Record<WorldId, LazyExoticComponent<ComponentType<WorldProps>>> = {
  cosmos: lazy(() => import('./cosmos/Cosmos')),
  abstract: lazy(() => import('./abstract/Abstract')),
  'happy-path': lazy(() => import('./happy-path/HappyPath')),
  kaleidoscope: lazy(() => import('./kaleidoscope/Kaleidoscope')),
}

/** Advances world time only while the session is active and motion is on, and sets the overall brightness. */
function Pace({ clock, motion }: { readonly clock: RefObject<SceneClock>; readonly motion: Motion }) {
  const gl = useThree((s) => s.gl)
  const speed = useRef(0)
  useFrame((_, delta) => {
    const s = session.getState()
    const c = clock.current, dt = Math.min(delta, 0.1)
    c.still = motion === 'still'
    if (!c.still && s.phase === 'active') c.seconds += dt
    // Travel gathers and loses speed over a second or two. A sudden start or stop is what makes people queasy.
    speed.current += ((motion === 'travel' ? paceOf(s) : 0) - speed.current) * Math.min(1, dt * 1.4)
    if (speed.current < 0.002) speed.current = 0
    c.travel += speed.current * dt
    gl.toneMappingExposure += (presenceOf(s) - gl.toneMappingExposure) * Math.min(1, delta * 2.5)
  }, -1)
  return null
}

export interface SceneHostProps {
  readonly settings: Settings
  readonly onSettings: (change: Partial<Settings>) => void
  readonly live: boolean
  readonly shaping: boolean
  readonly inPreview: boolean
  readonly label: string
}

export function SceneHost({ settings, onSettings, live, shaping, inPreview, label }: SceneHostProps) {
  const clock = useRef<SceneClock>({ seconds: 0, travel: 0, still: false })
  const World = SCENES[settings.world]
  useEffect(() => { if (live) Object.assign(clock.current, { seconds: 0, travel: 0 }) }, [settings.world, live])
  return (
    <Canvas
      aria-label={label} role="img" dpr={[1, 1.75]} frameloop={live ? 'always' : 'demand'}
      camera={{ position: [0, 1.2, 0], fov: 60, near: 0.1, far: 1000 }}
      onCreated={({ gl }) => { gl.toneMapping = LinearToneMapping; gl.toneMappingExposure = 0.3 }}
    >
      <color attach="background" args={['#17161f']} />
      <XR store={xr}>
        <Pace clock={clock} motion={motionIn(settings)} />
        <LookAround enabled={inPreview} {...(settings.world === 'kaleidoscope' ? { tilt: 0 } : {})} />
        <Suspense fallback={null}><World key={settings.world} clock={clock} settings={settings} onSettings={onSettings} shaping={shaping} /></Suspense>
        {/* Kaleidoscope brings its own panel. */}
        {settings.world !== 'kaleidoscope' && <VrTray settings={settings} onSettings={onSettings} />}
      </XR>
    </Canvas>
  )
}
