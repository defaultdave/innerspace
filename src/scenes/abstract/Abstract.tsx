import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, SphereGeometry, TorusGeometry, Vector3, type Group } from 'three'
import type { WorldProps } from '../contract'
import { ground, layered, mix, paint, shape, skyDome, smooth, spotTexture, useResource } from '../shared'

const c = (hex: string): Color => new Color(hex)
const LOW = c('#575060'), HIGH = c('#25242d'), WARM = c('#a18a90'), FLOOR = c('#6b6470'), FLOOR_FAR = c('#4c4652')

const makeRoom = (): BufferGeometry => skyDome((x, y, z, out) => {
  out.copy(LOW).lerp(HIGH, smooth(y / 0.85))
  out.lerp(WARM, smooth(1 - Math.hypot(x + 0.12, (y - 0.2) * 1.3) / 0.75) * (z < 0 ? 0.5 : 0))
})
const makeFloor = (): BufferGeometry => paint(ground(60, () => 0, 40, 90), (x, _y, z, out) => { out.copy(FLOOR).lerp(FLOOR_FAR, smooth((Math.hypot(x, z) - 3) / 34)) })

/** A tall closed form that follows a curve, with its own thickness at each height. */
function limb(points: readonly (readonly [number, number, number])[], width: (t: number) => number, squash: number): BufferGeometry {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  const rows = 90, cols = 56, pos: number[] = [], index: number[] = []
  for (let r = 0; r <= rows; r++) {
    const t = r / rows, p = curve.getPoint(t), w = width(t)
    for (let s = 0; s < cols; s++) { const a = (s / cols) * Math.PI * 2; pos.push(p.x + Math.cos(a) * w, p.y, p.z + Math.sin(a) * w * squash) }
  }
  for (let r = 0; r < rows; r++) for (let s = 0; s < cols; s++) {
    const a = r * cols + s, b = r * cols + ((s + 1) % cols)
    index.push(a, a + cols, b, b, a + cols, b + cols)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
const dome = (t: number): number => Math.sqrt(Math.max(0, 1 - Math.max(0, (t - 0.74) / 0.26) ** 2))

/** A tall, thin leaf that turns as it rises. */
const makeTeal = (): BufferGeometry => limb(
  [[0.5, 0, 0], [0.1, 0.9, 0.05], [-0.25, 1.9, 0.1], [0.05, 3.0, 0.05], [0.75, 4.1, -0.1]],
  (t) => 0.42 + 0.82 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88) ** 0.85) * dome(t) - 0.42 * smooth((t - 0.7) / 0.3), 0.36)
const makeColumn = (): BufferGeometry => limb([[0, 0, 0], [0.06, 1.6, 0], [0, 3.6, 0]], (t) => mix(1, 0.8, t) * dome(t), 0.8)

/** A leaning ring with a heavy foot: the opening is the resting point for the eyes. */
const makeRose = (): BufferGeometry => shape(new TorusGeometry(1.05, 0.62, 56, 130), (x, y, z) => {
  const low = smooth((0.6 - y) / 2.2)
  const swell = 1 + 0.07 * (layered(x * 0.7 + 3, y * 0.7 + 3, z * 0.7 + 3, 2) - 0.5) * 2
  return [x * swell * (1 + low * 0.34) + y * 0.2, Math.max(-1.52, y * swell * 1.12), z * swell * (1 + low * 0.45)]
})
const makePebble = (): BufferGeometry => shape(new SphereGeometry(1, 90, 60), (x, y, z) => {
  const k = 0.9 + 0.26 * layered(x * 0.8 + 6, y * 0.8 + 2, z * 0.8 + 9, 2)
  return [x * 1.25 * k, Math.max(-0.42, y * 0.66 * k), z * k]
})

const shadow = () => spotTexture(0.05)
const FORMS = [
  { id: 'rose', at: [-2.1, 1.52, -5.8], turn: 0.28, color: '#cf9fa6', shade: 5.2 },
  { id: 'teal', at: [1.7, 0, -7.4], turn: -0.35, color: '#72a5a6', shade: 4.4 },
  { id: 'pebble', at: [4.5, 0.42, -6.6], turn: 0.4, color: '#b3a6d6', shade: 3.9 },
] as const

export default function Abstract({ clock }: WorldProps) {
  const room = useResource(makeRoom), floor = useResource(makeFloor), shade = useResource(shadow)
  const rose = useResource(makeRose), teal = useResource(makeTeal), pebble = useResource(makePebble), column = useResource(makeColumn)
  const shapes = { rose, teal, pebble }
  const forms = useRef<Group>(null)

  useFrame(() => {
    const t = clock.current.seconds
    // Slow turning and breathing, about a minute a cycle. The floor and room never move.
    forms.current?.children.forEach((m, i) => {
      const f = FORMS[i]
      if (!f) return
      m.rotation.y = f.turn + Math.sin(t * 0.1 + i * 1.9) * 0.3
      const b = 1 + Math.sin(t * 0.13 + i * 2.3) * 0.025
      m.scale.set(2 - b, 1, 2 - b)
    })
  })

  return (
    <>
      <hemisphereLight args={['#e6dcea', '#6d6070', 2.1]} />
      <directionalLight position={[-6, 9, 5]} intensity={2.7} color="#ffeadd" />
      <mesh geometry={room} renderOrder={-10}><meshBasicMaterial vertexColors side={1} depthWrite={false} dithering /></mesh>
      <mesh geometry={floor}><meshBasicMaterial vertexColors dithering /></mesh>
      {FORMS.map((f) => (
        <mesh key={f.id} rotation={[-Math.PI / 2, 0, 0]} position={[f.at[0] + 0.3, 0.012, f.at[2] - 0.1]} renderOrder={1}>
          <planeGeometry args={[f.shade, f.shade * 0.72]} /><meshBasicMaterial map={shade} color="#17151d" transparent opacity={0.72} depthWrite={false} />
        </mesh>
      ))}
      <group ref={forms}>
        {FORMS.map((f) => <mesh key={f.id} geometry={shapes[f.id]} position={f.at}><meshLambertMaterial color={f.color} dithering /></mesh>)}
      </group>
      {([[-7.2, -12, 1.15], [6.2, -13, 1.5], [10.5, -6, 1.3], [-11, -4, 1.4], [7, 9, 1.4], [-7, 10, 1.2]] as const).map(([x, z, s], i) => (
        <mesh key={i} geometry={column} position={[x, 0, z]} scale={s}><meshLambertMaterial color="#716878" /></mesh>
      ))}
    </>
  )
}
