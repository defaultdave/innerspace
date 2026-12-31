import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { BufferAttribute, BufferGeometry, Color, Matrix4, Quaternion, Sphere, Vector3, type Group, type InstancedMesh } from 'three'
import type { SceneClock } from './contract'
import { mix, seeded } from './shared'

/**
 * A long way through a landscape. The person never moves: the landscape slides past them, so the sky, the tray and
 * the headset's own tracking need no special handling. The view is never turned.
 */
export interface Trail {
  /** Metres a second. */
  readonly speed: number
  /** Where the middle of the trail runs, left to right. Ahead is negative z. */
  readonly x: (z: number) => number
  readonly height: (x: number, z: number) => number
}

const BEHIND = 200, STEP = 1.25, COLUMNS = 40, HALF_WIDTH = 290, ROWS_IN_PIECE = 128

export interface Land { readonly pieces: readonly BufferGeometry[]; readonly dispose: () => void }

/** The ground either side of the trail, finest near it, cut into pieces so that only those in view are drawn. */
export function makeLand(trail: Trail, length: number, colorAt: (x: number, z: number, out: Color) => void): Land {
  const rows = Math.ceil((length + BEHIND) / STEP), wide = COLUMNS + 1
  const pos = new Float32Array((rows + 1) * wide * 3), col = new Float32Array(pos.length), c = new Color()
  for (let r = 0; r <= rows; r++) {
    const z = BEHIND - r * STEP, middle = trail.x(z)
    for (let k = 0; k < wide; k++) {
      const u = (k / COLUMNS) * 2 - 1, x = middle + Math.sign(u) * Math.abs(u) ** 2.6 * HALF_WIDTH, i = (r * wide + k) * 3
      pos[i] = x; pos[i + 1] = trail.height(x, z); pos[i + 2] = z
      colorAt(x, z, c)
      c.toArray(col, i)
    }
  }
  const quads = (from: number, to: number): number[] => {
    const index: number[] = []
    for (let r = from; r < to; r++) for (let k = 0; k < COLUMNS; k++) { const a = r * wide + k, b = a + wide; index.push(a, a + 1, b, a + 1, b + 1, b) }
    return index
  }
  const whole = new BufferGeometry()
  whole.setAttribute('position', new BufferAttribute(pos, 3))
  whole.setIndex(quads(0, rows))
  whole.computeVertexNormals()
  whole.setAttribute('color', new BufferAttribute(col, 3))
  const pieces: BufferGeometry[] = []
  for (let r = 0; r < rows; r += ROWS_IN_PIECE) {
    const end = Math.min(rows, r + ROWS_IN_PIECE), g = new BufferGeometry()
    // The pieces share one set of points, so there are no seams in the light between them.
    for (const name of ['position', 'normal', 'color']) g.setAttribute(name, whole.getAttribute(name))
    g.setIndex(quads(r, end))
    g.boundingSphere = new Sphere(new Vector3(0, 0, BEHIND - ((r + end) / 2) * STEP), HALF_WIDTH + 60)
    pieces.push(g)
  }
  return { pieces, dispose: () => { whole.dispose(); pieces.forEach((g) => g.dispose()) } }
}

/** The trail itself, a ribbon laid on the ground. It shares its rows with the ground, so the two never cross. */
export function makeRibbon(trail: Trail, length: number, halfWidth: number): BufferGeometry {
  const rows = Math.ceil((length + BEHIND) / STEP), pos: number[] = [], index: number[] = []
  for (let r = 0; r <= rows; r++) {
    const z = BEHIND - r * STEP, x = trail.x(z), slope = (trail.x(z - 0.5) - trail.x(z + 0.5)) * -1
    const w = halfWidth * Math.hypot(1, slope)
    for (const side of [-1, 1]) pos.push(x + side * w, trail.height(x + side * w, z) + 0.04, z)
    if (r < rows) { const a = r * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

const PIECE = ROWS_IN_PIECE * STEP

/** Draws only the pieces of ground between just behind the person and as far as they can see. */
export function Ground({ clock, trail, land, reach }: { readonly clock: RefObject<SceneClock>; readonly trail: Trail; readonly land: Land; readonly reach: number }) {
  const group = useRef<Group>(null)
  useFrame(() => {
    const d = travelled(clock.current, trail)
    group.current?.children.forEach((piece, i) => { const start = i * PIECE - BEHIND; piece.visible = start < d + reach && start + PIECE > d - BEHIND })
  })
  return <group ref={group}>{land.pieces.map((g, i) => <mesh key={i} geometry={g}><meshLambertMaterial vertexColors dithering /></mesh>)}</group>
}

export const travelled = (clock: SceneClock, trail: Trail): number => clock.travel * trail.speed

/** Slides everything inside it past the person, at the height of the trail. */
export function Moving({ clock, trail, children }: { readonly clock: RefObject<SceneClock>; readonly trail: Trail; readonly children: ReactNode }) {
  const group = useRef<Group>(null)
  useFrame(() => {
    const z = -travelled(clock.current, trail), x = trail.x(z)
    group.current?.position.set(-x, -trail.height(x, z), -z)
  })
  return <group ref={group}>{children}</group>
}

export interface Plant { readonly x: number; readonly z: number; readonly size: number; readonly tint: string }
export interface Planting {
  readonly seed: number
  /** How many in each stretch of the trail. */
  readonly count: number
  readonly near: number
  readonly far: number
  readonly sizes: readonly [number, number]
  readonly tints: readonly string[]
}
const STRETCH = 40

function plant(trail: Trail, p: Planting, stretch: number): Plant[] {
  const rnd = seeded(p.seed * 1000 + stretch)
  return Array.from({ length: p.count }, () => {
    const z = STRETCH - (stretch + rnd()) * STRETCH, side = rnd() < 0.5 ? -1 : 1
    return { x: trail.x(z) + side * mix(p.near, p.far, rnd() ** 1.7), z, size: mix(p.sizes[0], p.sizes[1], rnd()), tint: p.tints[Math.floor(rnd() * p.tints.length)] ?? '#fff' }
  })
}

const UP = new Vector3(0, 1, 0), SIDE = new Vector3(1, 0, 0)

interface PlantsProps {
  readonly clock: RefObject<SceneClock>
  readonly trail: Trail
  readonly planting: Planting
  readonly length: number
  readonly geometry: BufferGeometry
  /** Height above the ground, as a share of the plant's size. */
  readonly lift?: number
  readonly lean?: number
  /** How far ahead these are worth drawing. */
  readonly reach: number
  readonly glow?: boolean
  /** The shape brings its own colours, tinted by each plant's. */
  readonly painted?: boolean
}

/** Many copies of one shape, scattered along the trail in stretches. Only the stretches nearby are drawn. */
export function Plants({ clock, trail, planting, length, geometry, lift = 0, lean = 0, reach, glow = false, painted = false }: PlantsProps) {
  const group = useRef<Group>(null)
  const stretches = useMemo(() => Array.from({ length: Math.ceil(length / STRETCH) + 1 }, (_, i) => plant(trail, planting, i)), [trail, planting, length])
  useLayoutEffect(() => {
    const at = new Matrix4(), q = new Quaternion(), tilt = new Quaternion(), where = new Vector3(), size = new Vector3(), tint = new Color()
    group.current?.children.forEach((child, s) => {
      const mesh = child as InstancedMesh
      stretches[s]?.forEach((p, i) => {
        q.setFromAxisAngle(UP, i * 2.4)
        if (lean) q.multiply(tilt.setFromAxisAngle(SIDE, ((i % 7) - 3) * lean))
        at.compose(where.set(p.x, trail.height(p.x, p.z) + lift * p.size, p.z), q, size.setScalar(p.size))
        mesh.setMatrixAt(i, at)
        mesh.setColorAt(i, tint.set(p.tint))
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
    })
  }, [stretches, trail, lift, lean])
  useFrame(() => {
    const d = travelled(clock.current, trail)
    group.current?.children.forEach((child, s) => { const start = (s - 1) * STRETCH; child.visible = start < d + reach && start + STRETCH > d - 45 })
  })
  return (
    <group ref={group}>
      {stretches.map((list, s) => (
        <instancedMesh key={s} args={[geometry, undefined, list.length]}>{glow ? <meshBasicMaterial /> : <meshLambertMaterial vertexColors={painted} />}</instancedMesh>
      ))}
    </group>
  )
}
