import { useFrame } from '@react-three/fiber'
import { useRef, type RefObject } from 'react'
import { BufferGeometry, ConeGeometry, CylinderGeometry, Euler, Matrix4, Quaternion, SphereGeometry, TorusGeometry, Vector3, type Group } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { SceneClock } from './contract'
import { paint, seeded, smooth } from './shared'
import { travelled, type Trail } from './trail'

type Triple = readonly [number, number, number]
export type Part = readonly [kind: 'ball' | 'cone' | 'rod' | 'smile', at: Triple, size: Triple, color: string, turn?: Triple]

const SHAPES: Record<Part[0], () => BufferGeometry> = {
  ball: () => new SphereGeometry(1, 12, 9),
  cone: () => new ConeGeometry(1, 1, 9),
  rod: () => new CylinderGeometry(1, 1, 1, 7),
  smile: () => new TorusGeometry(1, 0.13, 4, 10, Math.PI),
}

/** Joins simple shapes into one painted geometry, so a whole creature costs two or three draws. */
export function sculpt(parts: readonly Part[]): BufferGeometry {
  const made = parts.map(([kind, at, size, color, turn = [0, 0, 0]]) => {
    const g = SHAPES[kind]()
    g.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...turn)), new Vector3(...size)))
    return paint(g, (_x, _y, _z, out) => { out.set(color) })
  })
  const joined = mergeGeometries(made)
  made.forEach((g) => g.dispose())
  return joined
}

export interface Spot<K extends string> { readonly kind: K; readonly ahead: number; readonly side: number; readonly phase: number }

/** Places creatures along the trail, first on one side and then the other, never close enough to startle. */
export function placeAlong<K extends string>(seed: number, kinds: readonly K[], first: number, gap: number, length: number, near: number, far: number): Spot<K>[] {
  const rnd = seeded(seed), spots: Spot<K>[] = []
  for (let ahead = first, i = 0; ahead < length; ahead += gap * (0.8 + 0.4 * rnd()), i++) {
    const kind = kinds[i % kinds.length]
    if (kind) spots.push({ kind, ahead, side: (i % 2 ? 1 : -1) * (near + (far - near) * rnd()), phase: rnd() * 6 })
  }
  return spots
}

/** How a creature is doing: 0 when it has not noticed you, 1 when it is greeting you. */
export interface Mood {
  readonly hello: number
  readonly t: number
  /** The turn, in radians, that would face the person. */
  readonly lookAt: number
  /** 1 while it is taking you in, then 0 once it has gone back to its own business. */
  readonly attention: number
}

/** Seconds a creature spends on you before it looks away. */
const GLANCE = 3.2

interface CreatureProps {
  readonly clock: RefObject<SceneClock>
  readonly trail: Trail
  readonly spot: Spot<string>
  /** How far ahead it notices you, in metres. */
  readonly notices: number
  readonly size?: number
  readonly pose: (group: Group, mood: Mood) => void
  readonly children: React.ReactNode
}

/** Stands beside the trail, faces the person as they come, and greets them slowly. */
export function Creature({ clock, trail, spot, notices, size = 1, pose, children }: CreatureProps) {
  const root = useRef<Group>(null), body = useRef<Group>(null)
  const state = useRef({ hello: 0, last: 0, met: 0 })
  const z = -spot.ahead, x = trail.x(z) + spot.side
  const faces = Math.atan2(-spot.side, 9)

  useFrame(() => {
    const r = root.current, b = body.current, s = state.current, c = clock.current
    if (!r || !b) return
    const gone = travelled(c, trail), toGo = spot.ahead - gone
    r.visible = toGo < 48 && toGo > -12
    if (!r.visible) return
    const near = toGo < notices && toGo > -5 ? 1 : 0
    // A new session starts everyone over. In Still, the nearest ones are already out, and nothing changes after that.
    if (c.seconds === 0 || c.seconds < s.last) { s.hello = c.still ? near : 0; s.met = c.still ? GLANCE / 2 : 0; s.last = 0 }
    const dt = Math.max(0, c.seconds - s.last)
    s.last = c.seconds
    if (near) s.met += dt
    // About two seconds from hidden to greeting, so nothing jumps out.
    s.hello = Math.min(1, Math.max(0, s.hello + Math.sign(near - s.hello) * Math.min(Math.abs(near - s.hello), dt / 2.2)))
    const look = Math.atan2(trail.x(-gone) - x, -gone - z) - faces
    const attention = smooth(s.met / 1.2) * (1 - smooth((s.met - GLANCE) / 1.8))
    pose(b, { attention, hello: smooth(s.hello), t: c.seconds + spot.phase, lookAt: Math.max(-1.1, Math.min(1.1, look)) })
  })

  return (
    <group ref={root} position={[x, trail.height(x, z), z]} rotation={[0, faces, 0]} scale={size}>
      <group ref={body}>{children}</group>
    </group>
  )
}
