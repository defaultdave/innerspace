import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BufferAttribute, BufferGeometry, Color, OctahedronGeometry, SphereGeometry, type Group, type Mesh } from 'three'
import type { WorldProps } from '../contract'
import { cloudTexture, layered, mix, noise, paint, seeded, shape, skyDome, smooth, spotTexture, useResource } from '../shared'
import { Ground, Moving, Plants, makeLand, makeRibbon, type Planting, type Trail } from '../trail'
import { Aliens } from './Aliens'

const c = (hex: string): Color => new Color(hex)
const NIGHT = c('#0f1029'), INDIGO = c('#24214d'), DUSK = c('#454072'), VIOLET = c('#7560a3'), TEAL = c('#3f7f8a'), ROSE = c('#94718f')
const NEAR = c('#262b4c'), FAR = c('#46707f'), IVORY = c('#f7ecd9'), SHADE = c('#c0a9b4'), MAUVE = c('#a891ae')

const makeSky = (): BufferGeometry => skyDome((x, y, z, out) => {
  const up = Math.max(0, y)
  out.copy(DUSK).lerp(INDIGO, smooth(up / 0.35)).lerp(NIGHT, smooth((up - 0.25) / 0.6))
  // One broad diagonal band of cloud, denser ahead, so the sky has a direction without any hard edge.
  const band = smooth(1 - Math.abs(y * 0.9 - x * 0.28 - 0.24) / 0.42)
  const n = layered(x * 2.4 + 9, y * 3.4 + 4, z * 2.4 + 7, 5)
  out.lerp(VIOLET, band * smooth((n - 0.36) * 2.4) * 0.55)
  out.lerp(TEAL, smooth(1 - Math.abs(y - 0.13) / 0.24) * smooth((layered(x * 2 + 31, y * 3, z * 2 + 5) - 0.42) * 3) * 0.5)
  out.lerp(ROSE, band * smooth((layered(x * 3 + 70, y * 4, z * 3) - 0.52) * 3) * 0.28)
})

/** Stars at a given range of distances. Sizes are in metres and constant, so nothing twinkles. */
const makeStars = (seed: number, count: number, near: number, far: number) => (): BufferGeometry => {
  const rnd = seeded(seed), pos = new Float32Array(count * 3), col = new Float32Array(count * 3), tint = new Color()
  for (let i = 0; i < count; i++) {
    const y = mix(0.03, 1, rnd() ** 1.25), a = rnd() * Math.PI * 2, r = mix(near, far, rnd()), flat = Math.sqrt(1 - y * y)
    pos.set([Math.cos(a) * flat * r, y * r, Math.sin(a) * flat * r], i * 3)
    tint.set(rnd() < 0.7 ? '#efe6da' : rnd() < 0.5 ? '#c9c3ea' : '#bfdcdc').multiplyScalar(mix(0.45, 1, rnd())).toArray(col, i * 3)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('color', new BufferAttribute(col, 3))
  return g
}

const makePlanet = (): BufferGeometry => paint(new SphereGeometry(13, 64, 44), (x, y, z, out) => {
  const wave = (noise(x * 0.12, y * 0.2, z * 0.12) - 0.5) * 2.4
  const bands = 0.5 + 0.5 * Math.sin((y + wave) * 0.85)
  out.copy(IVORY).lerp(SHADE, smooth(bands * 1.1 - 0.25) * 0.75).lerp(MAUVE, smooth(layered(x * 0.1 + 5, y * 0.5, z * 0.1) * 2 - 0.95) * 0.55)
})

/** Ten minutes of drifting, plus everything in sight beyond it. */
const DRIFT = 500, LENGTH = DRIFT + 270
const trailX = (z: number): number => Math.sin(-z * 0.042 + 0.2) * mix(0.4, 5, smooth(-z / 60)) + Math.sin(-z * 0.013) * 6 * smooth((-z - 50) / 120)
const trail: Trail = {
  speed: 0.8,
  x: trailX,
  height: (x, z) => 2.2 * (Math.cos(z * 0.024) - 1) * smooth((-z - 10) / 60) + (layered(x * 0.035 + 8, z * 0.035 + 3) - 0.42) * 9 * smooth((Math.abs(x - trailX(z)) - 7) / 55),
}
const makePlain = () => makeLand(trail, LENGTH, (x, z, out) => { out.copy(NEAR).lerp(FAR, smooth((Math.abs(x - trailX(z)) - 5) / 110)) })
const makeWay = () => makeRibbon(trail, LENGTH, 0.8)

const makeStone = (): BufferGeometry => shape(new SphereGeometry(1, 14, 10), (x, y, z) => {
  const k = 0.82 + 0.36 * layered(x * 0.9 + 4, y * 0.9 + 4, z * 0.9 + 4, 2)
  return [x * k, y * k * 0.55, z * k]
})
const makeCrystal = () => { const g = new OctahedronGeometry(1); g.scale(0.26, 1, 0.26); return g }
const makeBead = () => new SphereGeometry(1, 6, 5)
const STONES: Planting = { seed: 51, count: 16, near: 5.5, far: 60, sizes: [0.25, 1.9], tints: ['#5f6c98', '#56628f', '#6c749f'] }
const CRYSTALS: Planting = { seed: 52, count: 12, near: 6, far: 34, sizes: [0.4, 1.7], tints: ['#8fd3d0', '#b9a4ea', '#e9b7cb', '#a9c4f0'] }
const ADRIFT: Planting = { seed: 53, count: 7, near: 6, far: 30, sizes: [0.25, 0.8], tints: ['#7a84b0', '#8a7fae'] }
const BEADS: Planting = { seed: 54, count: 46, near: 0.95, far: 1.25, sizes: [0.025, 0.05], tints: ['#d9f2ea', '#f7ecd9', '#d8ccff'] }

const CLOUDS = [
  { at: [-62, 34, -96], size: [120, 52], tilt: 0.24, color: '#8a75b8', opacity: 0.32 },
  { at: [74, 20, -120], size: [130, 44], tilt: 0.16, color: '#5b9fa6', opacity: 0.3 },
  { at: [6, 52, -150], size: [150, 60], tilt: -0.2, color: '#75629f', opacity: 0.3 },
  { at: [-110, 26, 20], size: [110, 46], tilt: 0.1, color: '#5a8f9c', opacity: 0.22 },
  { at: [96, 40, 60], size: [120, 50], tilt: -0.1, color: '#7d6aa6', opacity: 0.22 },
] as const

const cloud = () => cloudTexture(3), glow = () => spotTexture(0.12), star = () => spotTexture(0.3)
const nearStars = makeStars(5, 130, 90, 170), midStars = makeStars(6, 520, 180, 330), farStars = makeStars(7, 1500, 380, 600)

export default function Cosmos({ clock }: WorldProps) {
  const sky = useResource(makeSky), planet = useResource(makePlanet), plain = useResource(makePlain), way = useResource(makeWay)
  const stone = useResource(makeStone), crystal = useResource(makeCrystal), bead = useResource(makeBead)
  const near = useResource(nearStars), mid = useResource(midStars), far = useResource(farStars)
  const cloudMap = useResource(cloud), glowMap = useResource(glow), starMap = useResource(star)
  const body = useRef<Mesh>(null), clouds = useRef<Group>(null), moon = useRef<Group>(null)

  useFrame(() => {
    const t = clock.current.seconds
    if (body.current) body.current.rotation.y = 0.5 + t * 0.006
    if (moon.current) moon.current.rotation.y = Math.sin(t * 0.008) * 0.05
    clouds.current?.children.forEach((m, i) => { m.position.x = (CLOUDS[i]?.at[0] ?? 0) + Math.sin(t * 0.02 + i * 2) * 2.5 })
  })

  const along = { clock, trail, length: DRIFT + 160 }
  return (
    <>
      <hemisphereLight args={['#b3a8de', '#837cb4', 2]} />
      <directionalLight position={[-34, 30, 46]} intensity={2.7} color="#fff1dc" />
      <mesh geometry={sky} renderOrder={-10}><meshBasicMaterial vertexColors side={1} depthWrite={false} dithering fog={false} /></mesh>
      {([[far, 2.6], [mid, 2], [near, 1.35]] as const).map(([g, size], i) => (
        <points key={i} geometry={g} renderOrder={-9 + i}><pointsMaterial map={starMap} size={size} vertexColors transparent depthWrite={false} sizeAttenuation /></points>
      ))}
      <group ref={clouds}>
        {CLOUDS.map((k, i) => (
          <mesh key={i} position={k.at} onUpdate={(m) => { m.lookAt(0, 1.2, 0); m.rotateZ(k.tilt) }} renderOrder={-5}>
            <planeGeometry args={[k.size[0], k.size[1]]} />
            <meshBasicMaterial map={cloudMap} color={k.color} transparent opacity={k.opacity} depthWrite={false} />
          </mesh>
        ))}
      </group>
      <group position={[18, 25, -63]}>
        <sprite scale={62} position={[4, 5, -14]} renderOrder={-4}><spriteMaterial map={glowMap} color="#d9c6d2" opacity={0.34} transparent depthWrite={false} /></sprite>
        <group rotation={[0.18, 0, -0.16]}><mesh ref={body} geometry={planet}><meshLambertMaterial vertexColors dithering /></mesh></group>
      </group>
      <group ref={moon}><mesh position={[-1.5, 23, -43]}><sphereGeometry args={[1.5, 28, 20]} /><meshLambertMaterial color="#a8cbc9" /></mesh></group>
      <Moving clock={clock} trail={trail}>
        <Ground clock={clock} trail={trail} land={plain} reach={270} />
        <mesh geometry={way}><meshLambertMaterial color="#5a6494" side={2} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} /></mesh>
        <Plants {...along} planting={BEADS} geometry={bead} lift={1.4} reach={70} glow />
        <Plants {...along} planting={STONES} geometry={stone} lift={0.2} reach={150} />
        <Plants {...along} planting={CRYSTALS} geometry={crystal} lift={0.55} lean={0.1} reach={120} />
        <Plants {...along} planting={ADRIFT} geometry={stone} lift={7} lean={0.3} reach={120} />
        <Aliens clock={clock} trail={trail} length={DRIFT + 50} />
      </Moving>
    </>
  )
}
