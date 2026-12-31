import { useFrame } from '@react-three/fiber'
import { useRef, useState, type RefObject } from 'react'
import type { BufferGeometry, Group } from 'three'
import type { SceneClock } from '../contract'
import { Creature, placeAlong, sculpt, type Mood, type Part } from '../creatures'
import { useResource } from '../shared'
import type { Trail } from '../trail'

const DARK = '#33292b'
const eyes = (x: number, y: number, z: number, r: number): Part[] => [
  ['ball', [x, y, z], [r, r, r], DARK], ['ball', [-x, y, z], [r, r, r], DARK],
  ['ball', [x * 1.04, y + r * 0.4, z + r * 0.75], [r * 0.32, r * 0.32, r * 0.32], '#ffffff'], ['ball', [-x * 0.9, y + r * 0.4, z + r * 0.8], [r * 0.32, r * 0.32, r * 0.32], '#ffffff'],
]
const legs = (x: number, front: number, back: number, h: number, r: number, color: string): Part[] =>
  [[x, front], [-x, front], [x, back], [-x, back]].map(([lx = 0, lz = 0]) => ['rod', [lx, h / 2, lz], [r, h, r], color] as const)

// Every animal faces +z. Heads are separate, so they can graze and look up.
const RABBIT = '#cdb49c', RABBIT_PALE = '#efe2d3', PINK = '#e8b4ae'
const rabbitBody = () => sculpt([
  ['ball', [0, 0.2, -0.02], [0.15, 0.17, 0.2], RABBIT], ['ball', [0, 0.17, 0.09], [0.1, 0.12, 0.1], RABBIT_PALE],
  ['ball', [0.1, 0.13, -0.09], [0.08, 0.11, 0.13], RABBIT], ['ball', [-0.1, 0.13, -0.09], [0.08, 0.11, 0.13], RABBIT],
  ['ball', [0, 0.2, -0.23], [0.065, 0.065, 0.06], '#fbf6ee'],
  ['ball', [0.06, 0.03, 0.14], [0.035, 0.03, 0.07], RABBIT_PALE], ['ball', [-0.06, 0.03, 0.14], [0.035, 0.03, 0.07], RABBIT_PALE],
])
const rabbitHead = () => sculpt([
  ['ball', [0, 0.06, 0.03], [0.11, 0.105, 0.115], RABBIT], ['ball', [0, 0.025, 0.115], [0.055, 0.045, 0.045], RABBIT_PALE], ['ball', [0, 0.045, 0.162], [0.016, 0.012, 0.012], PINK],
  ['ball', [0.05, 0.26, -0.02], [0.034, 0.14, 0.022], RABBIT, [0, 0, -0.16]], ['ball', [-0.05, 0.26, -0.02], [0.034, 0.14, 0.022], RABBIT, [0, 0, 0.16]],
  ['ball', [0.052, 0.255, -0.004], [0.019, 0.105, 0.014], PINK, [0, 0, -0.16]], ['ball', [-0.052, 0.255, -0.004], [0.019, 0.105, 0.014], PINK, [0, 0, 0.16]],
  ...eyes(0.075, 0.085, 0.095, 0.02),
])

const DEER = '#a78a6e', DEER_PALE = '#ecd9bf', HORN = '#8f755c'
const deerBody = () => sculpt([
  ['ball', [0, 0.92, 0], [0.22, 0.23, 0.44], DEER], ['ball', [0, 0.95, 0.28], [0.17, 0.21, 0.2], DEER], ['ball', [0, 0.82, 0.02], [0.17, 0.17, 0.36], DEER_PALE],
  ['ball', [0, 1.0, -0.43], [0.05, 0.09, 0.05], '#fbf6ee', [0.5, 0, 0]], ...legs(0.12, 0.27, -0.27, 0.8, 0.036, DEER),
  ...[[0.13, 1.09, -0.12], [-0.12, 1.1, -0.05], [0.12, 1.1, 0.08], [-0.13, 1.08, -0.24], [0.15, 1.03, -0.28], [-0.14, 1.08, 0.13]].map(([x = 0, y = 0, z = 0]): Part => ['ball', [x, y, z], [0.028, 0.016, 0.028], DEER_PALE]),
])
const deerHead = () => sculpt([
  ['ball', [0, 0.2, 0.08], [0.095, 0.3, 0.105], DEER, [0.35, 0, 0]], ['ball', [0, 0.5, 0.22], [0.11, 0.11, 0.15], DEER], ['ball', [0, 0.46, 0.36], [0.06, 0.055, 0.08], DEER_PALE], ['ball', [0, 0.475, 0.435], [0.024, 0.018, 0.016], DARK],
  ['ball', [0.15, 0.58, 0.13], [0.1, 0.038, 0.05], DEER, [0, 0, 0.45]], ['ball', [-0.15, 0.58, 0.13], [0.1, 0.038, 0.05], DEER, [0, 0, -0.45]],
  ['rod', [0.08, 0.7, 0.13], [0.013, 0.26, 0.013], HORN, [0, 0, -0.3]], ['rod', [-0.08, 0.7, 0.13], [0.013, 0.26, 0.013], HORN, [0, 0, 0.3]],
  ['rod', [0.15, 0.76, 0.13], [0.01, 0.13, 0.01], HORN, [0, 0, -1]], ['rod', [-0.15, 0.76, 0.13], [0.01, 0.13, 0.01], HORN, [0, 0, 1]],
  ...eyes(0.09, 0.53, 0.29, 0.024),
])

const WOOL = '#f4ebdc', FACE = '#6b5a58'
const sheepBody = () => sculpt([
  ...([[0, 0.6, 0, 0.32], [0.14, 0.64, 0.2, 0.22], [-0.14, 0.64, 0.2, 0.22], [0.16, 0.62, -0.18, 0.24], [-0.16, 0.62, -0.18, 0.24], [0, 0.78, 0.05, 0.24], [0, 0.72, -0.28, 0.21], [0, 0.55, 0.3, 0.2], [0.2, 0.5, 0.02, 0.2], [-0.2, 0.5, 0.02, 0.2]] as const).map(([x, y, z, r]): Part => ['ball', [x, y, z], [r, r, r], WOOL]),
  ...legs(0.15, 0.2, -0.2, 0.4, 0.042, FACE),
])
const sheepHead = () => sculpt([
  ['ball', [0, 0.05, 0.12], [0.12, 0.14, 0.17], FACE, [0.3, 0, 0]], ['ball', [0, 0.17, 0.05], [0.13, 0.09, 0.11], WOOL],
  ['ball', [0.16, 0.08, 0.05], [0.09, 0.035, 0.05], FACE, [0, 0, -0.35]], ['ball', [-0.16, 0.08, 0.05], [0.09, 0.035, 0.05], FACE, [0, 0, 0.35]],
  ...([1, -1] as const).flatMap((s): Part[] => [['ball', [s * 0.075, 0.09, 0.235], [0.027, 0.027, 0.02], '#fbf6ee'], ['ball', [s * 0.075, 0.09, 0.252], [0.014, 0.014, 0.01], DARK]]),
])

type Kind = 'rabbit' | 'deer' | 'sheep'
const KINDS: readonly Kind[] = ['rabbit', 'deer', 'sheep', 'rabbit', 'sheep', 'deer']
const HEAD_AT: Record<Kind, readonly [number, number, number]> = { rabbit: [0, 0.31, 0.1], deer: [0, 1.02, 0.34], sheep: [0, 0.66, 0.4] }
const GRAZING: Record<Kind, number> = { rabbit: 0.35, deer: 1.75, sheep: 0.85 }
const SIZE: Record<Kind, number> = { rabbit: 1.35, deer: 1.15, sheep: 1.2 }

const poseAs = (kind: Kind) => (g: Group, { hello, t, lookAt }: Mood): void => {
  const head = g.children[1]
  if (!head) return
  // Grazing or nosing about until you come near, then the head lifts and turns to you.
  head.rotation.x = GRAZING[kind] * (1 - hello) + Math.sin(t * 0.9) * 0.04
  head.rotation.y = lookAt * hello
  head.rotation.z = Math.sin(t * 0.7) * 0.1 * hello
  if (kind === 'rabbit') g.position.y = Math.max(0, Math.sin(t * 2.4)) ** 2 * 0.12 * hello
}
const POSES = { rabbit: poseAs('rabbit'), deer: poseAs('deer'), sheep: poseAs('sheep') }

const BIRDS = [[0, 0, 0], [-3.4, 0.7, 2.6], [3.2, 0.4, 3]] as const
const wing = () => sculpt([['ball', [0.62, 0, 0], [0.62, 0.035, 0.17], '#f7eee6', [0, 0.12, 0]]])
const birdBody = () => sculpt([['ball', [0, 0, 0], [0.13, 0.12, 0.38], '#f7eee6'], ['cone', [0, 0, -0.46], [0.05, 0.2, 0.05], '#dba977', [-Math.PI / 2, 0, 0]]])

/** A few pale birds gliding in wide, slow circles far overhead. */
export function Birds({ clock }: { readonly clock: RefObject<SceneClock> }) {
  const flock = useRef<Group>(null)
  const w = useResource(wing), b = useResource(birdBody)
  useFrame(() => {
    const g = flock.current, a = clock.current.seconds * 0.045 + 0.5
    if (!g) return
    g.position.set(Math.sin(a) * 34 - 4, 21, -58 + Math.cos(a) * 24)
    g.rotation.y = a - Math.PI / 2
    g.children.forEach((bird, i) => {
      const flap = Math.sin(clock.current.seconds * 1.7 + i * 1.3) * 0.32 + 0.12, [, left, right] = bird.children
      if (left) left.rotation.z = flap
      if (right) right.rotation.z = flap
    })
  })
  return (
    <group ref={flock}>
      {BIRDS.map((at, i) => (
        <group key={i} position={at}>
          <mesh geometry={b}><meshLambertMaterial vertexColors fog={false} /></mesh>
          <mesh geometry={w}><meshLambertMaterial vertexColors fog={false} /></mesh>
          <group scale={[-1, 1, 1]}><mesh geometry={w}><meshLambertMaterial vertexColors fog={false} side={2} /></mesh></group>
        </group>
      ))}
    </group>
  )
}

export function Animals({ clock, trail, length }: { readonly clock: RefObject<SceneClock>; readonly trail: Trail; readonly length: number }) {
  const bodies: Record<Kind, BufferGeometry> = { rabbit: useResource(rabbitBody), deer: useResource(deerBody), sheep: useResource(sheepBody) }
  const heads: Record<Kind, BufferGeometry> = { rabbit: useResource(rabbitHead), deer: useResource(deerHead), sheep: useResource(sheepHead) }
  const [spots] = useState(() => placeAlong(31, KINDS, 11, 12, length, 2.9, 4.6))
  return (
    <>
      {spots.map((spot) => (
        <Creature key={spot.ahead} clock={clock} trail={trail} spot={spot} notices={14} size={SIZE[spot.kind]} pose={POSES[spot.kind]}>
          <mesh geometry={bodies[spot.kind]}><meshLambertMaterial vertexColors /></mesh>
          <mesh geometry={heads[spot.kind]} position={HEAD_AT[spot.kind]}><meshLambertMaterial vertexColors /></mesh>
        </Creature>
      ))}
    </>
  )
}
