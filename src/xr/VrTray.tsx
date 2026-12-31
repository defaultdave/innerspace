import { useFrame, useThree } from '@react-three/fiber'
import { useXR } from '@react-three/xr'
import { useEffect, useRef, useState } from 'react'
import { Vector3, type Group } from 'three'
import { session, useSession } from '../app/session'
import { remainingLabel } from '../lib/session/session'
import type { Settings } from '../lib/settings/settings'
import { BODY, INK, Label, PAPER, TITLE, VrButton, VrVolume } from './VrControls'
import { leaveVr } from './useVr'

interface VrTrayProps { readonly settings: Settings; readonly onSettings: (change: Partial<Settings>) => void }

/** The controls a person in VR sees: a low tray that stays where it was put, and a quiet button when it is closed. */
export function VrTray(props: VrTrayProps) {
  const inVr = useXR((s) => s.session !== undefined)
  return inVr ? <Tray {...props} /> : null
}

function Tray({ settings, onSettings }: VrTrayProps) {
  const phase = useSession((s) => s.phase)
  const time = useSession(remainingLabel)
  const [wanted, setWanted] = useState(true)
  const place = useRef<Group>(null), placed = useRef(false), wasDown = useRef(false)
  const gl = useThree((s) => s.gl)
  const paused = phase === 'paused'
  // A paused or finished session always shows its controls.
  const open = wanted || phase !== 'active'

  // Open at first, so the person has seen where it lives, then out of the way.
  useEffect(() => { const hide = setTimeout(() => setWanted(false), 7000); return () => clearTimeout(hide) }, [])

  useFrame(() => {
    const g = place.current
    if (!g) return
    if (!placed.current) {
      const head = gl.xr.getCamera().getWorldPosition(new Vector3())
      if (head.y > 0.3) {
        // Placed once, from where the person sits. After that it never follows the head.
        g.position.set(head.x, Math.max(0.35, head.y - 0.48), head.z - 0.95)
        placed.current = true
      }
    }
    // A or X on the controllers also opens and closes the tray.
    let down = false
    for (const source of gl.xr.getSession()?.inputSources ?? []) if (source.gamepad?.buttons[4]?.pressed) down = true
    if (down && !wasDown.current) setWanted((o) => !o)
    wasDown.current = down
  })

  return (
    <group ref={place} position={[0, 0.7, -0.95]} rotation={[-0.62, 0, 0]}>
      {!open && <VrButton at={[0, 0]} w={0.24} text="Controls" press={() => setWanted(true)} />}
      {open && <mesh renderOrder={11}><Label w={0.88} h={0.27} text="" look={{ fill: INK, ink: INK, font: `16px ${BODY}` }} /></mesh>}
      {open && phase === 'finished' && (
        <>
          <mesh position={[0, 0.05, 0.004]} renderOrder={12}><Label w={0.7} h={0.08} text="Your session is complete" look={{ ink: PAPER, font: `400 62px ${TITLE}` }} /></mesh>
          <VrButton at={[0, -0.055]} w={0.3} h={0.08} text="Leave VR" primary press={leaveVr} />
        </>
      )}
      {open && phase !== 'finished' && (
        <>
          <mesh position={[-0.275, 0.06, 0.004]} renderOrder={12}>
            <Label w={0.27} h={0.08} text={paused ? `Paused, ${time} left` : `${time} left`} look={{ ink: PAPER, font: `400 ${paused ? 38 : 52}px ${TITLE}`, align: 'left' }} />
          </mesh>
          <VrButton at={[-0.01, 0.06]} w={0.23} h={0.085} text={paused ? 'Resume' : 'Pause'} primary press={() => (paused ? session.resume() : session.pause('user'))} />
          <VrButton at={[0.215, 0.06]} w={0.2} h={0.085} text="End session" press={leaveVr} />
          <VrButton at={[0.373, 0.06]} w={0.096} h={0.085} text="Hide" press={() => setWanted(false)} />
          <VrButton at={[-0.355, -0.062]} w={0.11} text="Still" on={settings.motion === 'still'} press={() => onSettings({ motion: 'still' })} />
          <VrButton at={[-0.225, -0.062]} w={0.13} text="Gentle" on={settings.motion === 'gentle'} press={() => onSettings({ motion: 'gentle' })} />
          <VrButton at={[-0.035, -0.062]} w={0.22} text={settings.sound ? 'Mute' : 'Turn sound on'} press={() => onSettings({ sound: !settings.sound })} />
          <VrVolume at={[0.25, -0.062]} w={0.33} value={settings.volume} set={(volume) => onSettings({ volume })} />
        </>
      )}
    </group>
  )
}
