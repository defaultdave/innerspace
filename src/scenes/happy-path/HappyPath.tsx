import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useRef } from 'react'
import { BufferAttribute, BufferGeometry, Color, ConeGeometry, IcosahedronGeometry, Matrix4, Quaternion, SphereGeometry, Vector3, type Group, type InstancedMesh } from 'three'
import type { WorldProps } from '../contract'
import { cloudTexture, ground, layered, mix, paint, seeded, shape, skyDome, smooth, spotTexture, useResource } from '../shared'

const c = (hex: string): Color => new Color(hex)
const BLUE = c('#9dc0d1'), PINK = c('#e3cbc9'), GOLD = c('#f8ddb0'), HAZE = '#efd6bd'
const SAGE = c('#86a184'), MOSS = c('#a7b487'), DEEP = c('#67846d')

/** Where the path runs, left to right, at each distance ahead. Negative z is ahead. */
const pathX = (z: number): number => { const d = -z; return Math.sin(d * 0.062 + 0.35) * mix(0.5, 13, smooth(d / 70)) * mix(1, 0.45, smooth((d - 90) / 90)) }
const roll = (x: number, z: number): number => {
  const ahead = -z, d = Math.hypot(x, z)
  return -8.5 * smooth((ahead - 5) / 46) + 13 * smooth((ahead - 72) / 110) + (layered(x * 0.022 + 40, z * 0.022 + 11, 0, 3) - 0.5) * 17 * smooth((d - 8) / 45)
}
const height = (x: number, z: number): number => {
  if (z > 6) return roll(x, z)
  const middle = pathX(z)
  return mix(roll(middle, z), roll(x, z), smooth((Math.abs(x - middle) - 2.2) / 9))
}

const makeSky = (): BufferGeometry => skyDome((_x, y, z, out) => {
  const toSun = smooth((-z + 0.35) / 1.3)
  out.copy(GOLD).lerp(PINK, smooth(y / 0.2) * (1 - 0.35 * toSun)).lerp(BLUE, smooth((y - 0.12) / 0.55))
  out.lerp(PINK, (1 - toSun) * smooth(1 - y / 0.3) * 0.5)
})
const makeLand = (): BufferGeometry => paint(ground(290, height, 110, 180), (x, _y, z, out) => {
  out.copy(SAGE).lerp(MOSS, smooth((layered(x * 0.05 + 3, z * 0.05 + 8) - 0.35) * 2.6)).lerp(DEEP, smooth((layered(x * 0.02 + 60, z * 0.02) - 0.5) * 4) * 0.5)
})
const makePath = (): BufferGeometry => {
  const steps = 420, pos: number[] = [], index: number[] = []
  for (let i = 0; i <= steps; i++) {
    const z = mix(1.5, -205, i / steps), x = pathX(z), slope = (pathX(z - 0.4) - pathX(z + 0.4)) / 0.8, len = Math.hypot(1, slope)
    const w = mix(0.85, 1.75, smooth(-z / 60)) * (0.94 + 0.12 * layered(z * 0.3, 2))
    for (const side of [-1, 1]) { const px = x + (side * w) / len, pz = z + (side * w * slope) / len; pos.push(px, height(px, pz) + 0.05 + smooth(-z / 60) * 0.22, pz) }
    if (i < steps) { const a = i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}
/** A far line of hills, as a strip standing around the horizon. */
const makeRidge = (radius: number, low: number, high: number, seed: number) => (): BufferGeometry => {
  const n = 220, pos: number[] = [], index: number[] = []
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, x = Math.sin(a) * radius, z = Math.cos(a) * radius
    pos.push(x, -30, z, x, mix(low, high, layered(Math.sin(a) * 2.6 + seed, Math.cos(a) * 2.6 + seed, 0, 4)), z)
    if (i < n) { const k = i * 2; index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  return g
}
const makeCrown = (): BufferGeometry => shape(new SphereGeometry(1, 28, 20), (x, y, z) => {
  const k = 0.86 + 0.3 * layered(x + 5, y + 5, z + 5, 2), taper = mix(1.08, 0.62, smooth((y + 1) / 2))
  return [x * k * taper, y * 1.5 * k, z * k * taper]
})
const makeBlade = (): BufferGeometry => { const g = new ConeGeometry(0.012, 0.3, 3, 1); g.translate(0, 0.14, 0); return g }

interface Plant { readonly x: number; readonly z: number; readonly size: number; readonly tint: string }
function scatter(seed: number, count: number, near: number, far: number, clear: number, sizes: readonly [number, number], tints: readonly string[]): Plant[] {
  const rnd = seeded(seed), out: Plant[] = []
  for (let tries = 0; out.length < count && tries < count * 20; tries++) {
    const a = rnd() * Math.PI * 2, d = mix(near, far, rnd() ** 1.4), x = Math.sin(a) * d, z = Math.cos(a) * d
    if (Math.abs(x - pathX(Math.min(1.5, z))) < clear + Math.max(0, -z) * 0.03) continue
    out.push({ x, z, size: mix(sizes[0], sizes[1], rnd()), tint: tints[Math.floor(rnd() * tints.length)] ?? '#fff' })
  }
  return out
}
const TREES = scatter(21, 90, 17, 135, 6, [1.3, 3.1], ['#7d9b80', '#8fa983', '#a3b386', '#6f8f79'])
const GRASS = scatter(22, 3600, 1.3, 20, 1.1, [0.45, 1.15], ['#8fae84', '#a9ba84', '#7a9a7c', '#bcc38f'])
const FLOWERS = scatter(23, 420, 2.2, 24, 1.2, [0.018, 0.04], ['#e6b3b0', '#f4d9a6', '#f3e4da', '#d9a6b4'])

const UP = new Vector3(0, 1, 0)
function Plants({ plants, geometry, lift, spin, color: one }: { readonly plants: readonly Plant[]; readonly geometry: BufferGeometry; readonly lift: number; readonly spin: boolean; readonly color?: string }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const m = mesh.current
    if (!m) return
    const at = new Matrix4(), q = new Quaternion(), tilt = new Quaternion(), side = new Vector3(1, 0, 0), color = new Color()
    plants.forEach((p, i) => {
      q.setFromAxisAngle(UP, i * 2.4)
      if (spin) q.multiply(tilt.setFromAxisAngle(side, ((i % 7) - 3) * 0.12))
      at.compose(new Vector3(p.x, height(p.x, p.z) + lift * p.size, p.z), q, new Vector3(p.size, p.size, p.size))
      m.setMatrixAt(i, at); m.setColorAt(i, color.set(one ?? p.tint))
    })
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
    m.computeBoundingSphere()
  }, [plants, lift, spin, one])
  return <instancedMesh ref={mesh} args={[geometry, undefined, plants.length]}><meshLambertMaterial /></instancedMesh>
}

const cloud = () => cloudTexture(14), glow = () => spotTexture(0.08)
const ridgeA = makeRidge(330, -4, 40, 3), ridgeB = makeRidge(420, 12, 74, 9), makePetal = () => new IcosahedronGeometry(1, 1)
const makeTrunk = () => { const g = new ConeGeometry(0.16, 1.9, 7); g.translate(0, 0.6, 0); return g }
const CLOUDS = [[-150, 120, -360, 170, 34], [120, 150, -380, 200, 36], [-260, 130, -160, 160, 34], [270, 140, -120, 170, 34], [40, 170, 300, 200, 40]] as const

export default function HappyPath({ clock }: WorldProps) {
  const sky = useResource(makeSky), land = useResource(makeLand), path = useResource(makePath)
  const nearRidge = useResource(ridgeA), farRidge = useResource(ridgeB)
  const crown = useResource(makeCrown), trunk = useResource(makeTrunk), blade = useResource(makeBlade), petal = useResource(makePetal)
  const cloudMap = useResource(cloud), glowMap = useResource(glow)
  const clouds = useRef<Group>(null)

  useFrame(() => {
    const t = clock.current.seconds
    clouds.current?.children.forEach((m, i) => { m.position.x = (CLOUDS[i]?.[0] ?? 0) + Math.sin(t * 0.012 + i) * 16 })
  })

  return (
    <>
      <fog attach="fog" args={[HAZE, 30, 330]} />
      <hemisphereLight args={['#fbeee6', '#a3b38f', 2.7]} />
      <directionalLight position={[-14, 20, 6]} intensity={1.9} color="#ffe7c4" />
      <mesh geometry={sky} renderOrder={-10}><meshBasicMaterial vertexColors side={1} depthWrite={false} dithering fog={false} /></mesh>
      <sprite position={[30, 44, -560]} scale={430} renderOrder={-9}><spriteMaterial map={glowMap} color="#fff3d2" opacity={0.8} transparent depthWrite={false} fog={false} /></sprite>
      <group ref={clouds}>
        {CLOUDS.map(([x, y, z, w, h], i) => (
          <mesh key={i} position={[x, y, z]} onUpdate={(m) => m.lookAt(0, 1.2, 0)} renderOrder={-8}><planeGeometry args={[w, h]} /><meshBasicMaterial map={cloudMap} color="#fbeee4" transparent opacity={0.55} depthWrite={false} fog={false} /></mesh>
        ))}
      </group>
      <mesh geometry={farRidge} renderOrder={-7}><meshBasicMaterial color="#dcc6c6" side={2} fog={false} /></mesh>
      <mesh geometry={nearRidge} renderOrder={-6}><meshBasicMaterial color="#c9bfb4" side={2} fog={false} /></mesh>
      <mesh geometry={land}><meshLambertMaterial vertexColors dithering /></mesh>
      <mesh geometry={path}><meshLambertMaterial color="#d8c19c" side={2} /></mesh>
      <Plants plants={TREES} geometry={trunk} lift={0} spin={false} color="#8a7468" />
      <Plants plants={TREES} geometry={crown} lift={1.75} spin={false} />
      <Plants plants={GRASS} geometry={blade} lift={0} spin />
      <Plants plants={FLOWERS} geometry={petal} lift={4.5} spin={false} />
    </>
  )
}
