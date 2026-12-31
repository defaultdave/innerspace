import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { XR } from '@react-three/xr'
import { Suspense, lazy, useEffect, useRef, type ComponentType, type LazyExoticComponent, type RefObject } from 'react'
import { LinearToneMapping } from 'three'
import { session } from '../app/session'
import { presenceOf } from '../lib/session/session'
import type { Settings } from '../lib/settings/settings'
import type { WorldId } from '../lib/worlds/worlds'
import { VrTray } from '../xr/VrTray'
import { xr } from '../xr/store'
import { LookAround } from './LookAround'
import type { SceneClock, WorldProps } from './contract'

const SCENES: Record<WorldId, LazyExoticComponent<ComponentType<WorldProps>>> = {
  cosmos: lazy(() => import('./cosmos/Cosmos')),
  abstract: lazy(() => import('./abstract/Abstract')),
  'happy-path': lazy(() => import('./happy-path/HappyPath')),
}

/** Advances world time only while the session is active and motion is on, and sets the overall brightness. */
function Pace({ clock, moving }: { readonly clock: RefObject<SceneClock>; readonly moving: boolean }) {
  const gl = useThree((s) => s.gl)
  useFrame((_, delta) => {
    const s = session.getState()
    if (moving && s.phase === 'active') clock.current.seconds += Math.min(delta, 0.1)
    gl.toneMappingExposure += (presenceOf(s) - gl.toneMappingExposure) * Math.min(1, delta * 2.5)
  }, -1)
  return null
}

export interface SceneHostProps {
  readonly settings: Settings
  readonly onSettings: (change: Partial<Settings>) => void
  readonly live: boolean
  readonly inPreview: boolean
  readonly label: string
}

export function SceneHost({ settings, onSettings, live, inPreview, label }: SceneHostProps) {
  const clock = useRef<SceneClock>({ seconds: 0 })
  const World = SCENES[settings.world]
  useEffect(() => { clock.current.seconds = 0 }, [settings.world])
  return (
    <Canvas
      aria-label={label} role="img" dpr={[1, 1.75]} frameloop={live ? 'always' : 'demand'}
      camera={{ position: [0, 1.2, 0], fov: 60, near: 0.1, far: 1000 }}
      onCreated={({ gl }) => { gl.toneMapping = LinearToneMapping; gl.toneMappingExposure = 0.3 }}
    >
      <color attach="background" args={['#17161f']} />
      <XR store={xr}>
        <Pace clock={clock} moving={settings.motion === 'gentle'} />
        <LookAround enabled={inPreview} />
        <Suspense fallback={null}><World key={settings.world} clock={clock} /></Suspense>
        <VrTray settings={settings} onSettings={onSettings} />
      </XR>
    </Canvas>
  )
}
