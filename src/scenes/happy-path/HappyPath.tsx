import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BufferAttribute, BufferGeometry, Color, ConeGeometry, OctahedronGeometry, SphereGeometry, type Group } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { WorldProps } from '../contract'
import { cloudTexture, layered, mix, paint, shape, skyDome, smooth, spotTexture, useResource } from '../shared'
import { Ground, Moving, Plants, makeLand, makeRibbon, type Planting, type Trail } from '../trail'
import { Animals, Birds } from './Animals'

const c = (hex: string): Color => new Color(hex)
const BLUE = c('#9dc0d1'), PINK = c('#e3cbc9'), GOLD = c('#f8ddb0'), HAZE = '#efd6bd'
const SAGE = c('#86a184'), MOSS = c('#a7b487'), DEEP = c('#67846d')

/** Ten minutes of slow walking, plus everything in sight beyond it. */
const WALK = 440, LENGTH = WALK + 330

const pathX = (z: number): number => { const d = -z; return Math.sin(d * 0.05 + 0.3) * mix(0.6, 6.5, smooth(d / 60)) + Math.sin(d * 0.017) * 5 * smooth((d - 60) / 100) }
const roll = (x: number, z: number, off: number): number => {
  const ahead = -z
  return -8 * smooth((ahead - 5) / 60) + 10 * smooth((ahead - 80) / 130) + 4.5 * (Math.cos((ahead - 210) * 0.02) - 1) * smooth((ahead - 210) / 90)
    + (layered(x * 0.022 + 40, z * 0.022 + 11, 0, 3) - 0.5) * 17 * smooth((off - 6) / 45)
}
const trail: Trail = {
  speed: 0.7,
  x: pathX,
  height: (x, z) => roll(x, z, Math.abs(x - pathX(z))),
}

const makeSky = (): BufferGeometry => skyDome((_x, y, z, out) => {
  const toSun = smooth((-z + 0.35) / 1.3)
  out.copy(GOLD).lerp(PINK, smooth(y / 0.2) * (1 - 0.35 * toSun)).lerp(BLUE, smooth((y - 0.12) / 0.55))
  out.lerp(PINK, (1 - toSun) * smooth(1 - y / 0.3) * 0.5)
})
const makeGround = () => makeLand(trail, LENGTH, (x, z, out) => {
  out.copy(SAGE).lerp(MOSS, smooth((layered(x * 0.05 + 3, z * 0.05 + 8) - 0.35) * 2.6)).lerp(DEEP, smooth((layered(x * 0.02 + 60, z * 0.02) - 0.5) * 4) * 0.5)
})
const makePath = () => makeRibbon(trail, LENGTH, 0.95)

/** A far line of hills, as a strip standing around the horizon. */
const makeRidge = (radius: number, low: number, high: number, seed: number) => (): BufferGeometry => {
  const n = 220, pos: number[] = [], index: number[] = []
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, x = Math.sin(a) * radius, z = Math.cos(a) * radius
    pos.push(x, -60, z, x, mix(low, high, layered(Math.sin(a) * 2.6 + seed, Math.cos(a) * 2.6 + seed, 0, 4)), z)
    if (i < n) { const k = i * 2; index.push(k, k + 2, k + 1, k + 1, k + 2, k + 3) }
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  return g
}
const makeCrown = (): BufferGeometry => shape(new SphereGeometry(1, 14, 10), (x, y, z) => {
  const k = 0.86 + 0.3 * layered(x + 5, y + 5, z + 5, 2), taper = mix(1.08, 0.62, smooth((y + 1) / 2))
  return [x * k * taper, y * 1.5 * k, z * k * taper]
})
const makeTree = (): BufferGeometry => {
  const crown = makeCrown().translate(0, 1.75, 0), trunk = new ConeGeometry(0.16, 1.9, 7).translate(0, 0.6, 0)
  trunk.deleteAttribute('uv')
  const tree = mergeGeometries([paint(crown, (_x, _y, _z, out) => { out.set('#ffffff') }), paint(trunk, (_x, _y, _z, out) => { out.set('#d9a08c') })])
  crown.dispose(); trunk.dispose()
  return tree
}
const makeBlade = () => { const g = new ConeGeometry(0.012, 0.3, 3, 1, true); g.translate(0, 0.14, 0); return g }
const makePetal = () => new OctahedronGeometry(1, 0)

const TREES: Planting = { seed: 21, count: 13, near: 8, far: 95, sizes: [1.3, 3.1], tints: ['#7d9b80', '#8fa983', '#a3b386', '#6f8f79'] }
const GRASS: Planting = { seed: 22, count: 1900, near: 1.05, far: 14, sizes: [0.45, 1.15], tints: ['#8fae84', '#a9ba84', '#7a9a7c', '#bcc38f'] }
const FLOWERS: Planting = { seed: 23, count: 200, near: 1.2, far: 18, sizes: [0.018, 0.04], tints: ['#e6b3b0', '#f4d9a6', '#f3e4da', '#d9a6b4'] }

const cloud = () => cloudTexture(14), glow = () => spotTexture(0.08)
const ridgeA = makeRidge(330, -4, 40, 3), ridgeB = makeRidge(420, 12, 74, 9)
const CLOUDS = [[-150, 120, -360, 170, 34], [120, 150, -380, 200, 36], [-260, 130, -160, 160, 34], [270, 140, -120, 170, 34], [40, 170, 300, 200, 40]] as const

export default function HappyPath({ clock }: WorldProps) {
  const sky = useResource(makeSky), land = useResource(makeGround), path = useResource(makePath)
  const nearRidge = useResource(ridgeA), farRidge = useResource(ridgeB)
  const tree = useResource(makeTree), blade = useResource(makeBlade), petal = useResource(makePetal)
  const cloudMap = useResource(cloud), glowMap = useResource(glow)
  const clouds = useRef<Group>(null)

  useFrame(() => {
    const t = clock.current.seconds
    clouds.current?.children.forEach((m, i) => { m.position.x = (CLOUDS[i]?.[0] ?? 0) + Math.sin(t * 0.012 + i) * 16 })
  })

  const along = { clock, trail, length: WALK + 160 }
  return (
    <>
      <fog attach="fog" args={[HAZE, 30, 320]} />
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
      <Birds clock={clock} />
      <Moving clock={clock} trail={trail}>
        <Ground clock={clock} trail={trail} land={land} reach={320} />
        <mesh geometry={path}><meshLambertMaterial color="#c6b696" side={2} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} /></mesh>
        <Plants {...along} planting={TREES} geometry={tree} reach={260} painted />
        <Plants {...along} planting={GRASS} geometry={blade} lean={0.12} reach={42} />
        <Plants {...along} planting={FLOWERS} geometry={petal} lift={4.5} reach={50} />
        <Animals clock={clock} trail={trail} length={WALK + 60} />
      </Moving>
    </>
  )
}
