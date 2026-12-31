import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { CanvasTexture, Matrix4, Quaternion, SphereGeometry, SRGBColorSpace, Vector3, type BufferGeometry, type Group, type InstancedMesh, type SpriteMaterial } from 'three'
import type { SceneClock } from '../contract'
import { Creature, placeAlong, sculpt, type Mood, type Part, type Spot } from '../creatures'
import { layered, shape, useResource } from '../shared'
import type { Trail } from '../trail'

const INK = '#1d1a33', SHINE = '#ffffff', BLUSH = '#eba3b0'
const eye = (x: number, y: number, z: number, r: number): Part[] => [
  ['ball', [x, y, z], [r, r * 1.15, r * 0.7], INK], ['ball', [x + r * 0.3, y + r * 0.45, z + r * 0.58], [r * 0.3, r * 0.3, r * 0.2], SHINE], ['ball', [x - r * 0.3, y - r * 0.35, z + r * 0.6], [r * 0.14, r * 0.14, r * 0.1], SHINE],
]
const smile = (y: number, z: number, r: number): Part => ['smile', [0, y, z], [r, r * 0.75, r], INK, [0, 0, Math.PI]]
const feeler = (x: number, y: number, h: number, lean: number, stalk: string, tip: string): Part[] => [
  ['rod', [x + Math.sin(-lean) * h * 0.5, y + h * 0.5, 0], [0.014, h, 0.014], stalk, [0, 0, lean]], ['ball', [x + Math.sin(-lean) * h, y + h * Math.cos(lean), 0], [0.05, 0.05, 0.05], tip],
]

// Everyone faces +z and has a second shape, an arm, for waving.
const MINT = '#8fd6bf', MINT_PALE = '#d5f3e6'
const beanBody = () => sculpt([
  ['ball', [0, 0.52, 0], [0.34, 0.5, 0.3], MINT], ['ball', [0, 0.4, 0.1], [0.23, 0.3, 0.23], MINT_PALE],
  ...eye(0.13, 0.7, 0.25, 0.085), ...eye(-0.13, 0.7, 0.25, 0.085), smile(0.6, 0.315, 0.055),
  ['ball', [0.23, 0.58, 0.2], [0.04, 0.028, 0.02], BLUSH], ['ball', [-0.23, 0.58, 0.2], [0.04, 0.028, 0.02], BLUSH],
  ...feeler(0.12, 0.96, 0.24, -0.35, MINT, '#fff0b8'), ...feeler(-0.12, 0.96, 0.24, 0.35, MINT, '#fff0b8'),
  ['ball', [-0.35, 0.42, 0.04], [0.06, 0.17, 0.06], MINT, [0, 0, -0.4]],
])
const beanArm = () => sculpt([['ball', [0, 0.17, 0], [0.062, 0.2, 0.062], MINT], ['ball', [0, 0.36, 0], [0.085, 0.085, 0.07], MINT_PALE]])

const LILAC = '#b9a4ea', LILAC_PALE = '#e6dcfb'
const stalkBody = () => sculpt([
  ['ball', [0, 0.32, 0], [0.26, 0.34, 0.24], LILAC], ['ball', [0, 0.28, 0.08], [0.17, 0.22, 0.18], LILAC_PALE], ['rod', [0, 0.78, 0], [0.075, 0.5, 0.075], LILAC],
  ['ball', [0, 1.14, 0], [0.24, 0.23, 0.22], LILAC], ['ball', [0, 1.17, 0.11], [0.155, 0.155, 0.13], '#fbf7ff'], ...eye(0, 1.17, 0.21, 0.08), smile(1.0, 0.18, 0.05),
  ...feeler(0, 1.34, 0.2, 0, LILAC, '#aef0e6'), ['ball', [-0.29, 0.42, 0], [0.045, 0.19, 0.045], LILAC, [0, 0, -0.5]],
])
const stalkArm = () => sculpt([['ball', [0, 0.18, 0], [0.047, 0.22, 0.047], LILAC], ['ball', [0, 0.39, 0], [0.07, 0.07, 0.06], LILAC_PALE]])

const PEACH = '#f4b79f', PEACH_PALE = '#fde2d2'
const puffBody = () => sculpt([
  ['ball', [0, 0.34, 0], [0.36, 0.34, 0.34], PEACH], ['ball', [0, 0.27, 0.13], [0.24, 0.21, 0.23], PEACH_PALE],
  ...eye(0.12, 0.42, 0.285, 0.07), ...eye(-0.12, 0.42, 0.285, 0.07), smile(0.31, 0.345, 0.05),
  ['cone', [0.2, 0.68, 0], [0.09, 0.2, 0.06], PEACH, [0, 0, -0.35]], ['cone', [-0.2, 0.68, 0], [0.09, 0.2, 0.06], PEACH, [0, 0, 0.35]],
  ['ball', [0.13, 0.03, 0.1], [0.09, 0.05, 0.12], PEACH], ['ball', [-0.13, 0.03, 0.1], [0.09, 0.05, 0.12], PEACH],
])
const puffArm = () => sculpt([['ball', [0, 0.11, 0], [0.06, 0.13, 0.055], PEACH], ['ball', [0, 0.22, 0], [0.065, 0.06, 0.055], PEACH_PALE]])

type Kind = 'bean' | 'stalk' | 'puff'
const KINDS: readonly Kind[] = ['bean', 'puff', 'stalk']
const SHOULDER: Record<Kind, readonly [number, number, number]> = { bean: [0.3, 0.55, 0.04], stalk: [0.22, 0.46, 0.02], puff: [0.32, 0.38, 0.04] }
const SIZE: Record<Kind, number> = { bean: 1.1, stalk: 1, puff: 1.05 }
const TALL: Record<Kind, number> = { bean: 1.45, stalk: 1.75, puff: 1 }

/** Rises from behind its stone, tilts its head, waves, and settles back down once you have gone by. */
const poseAs = (kind: Kind) => (g: Group, { hello, t, lookAt }: Mood): void => {
  const [who, bubble] = g.children, arm = who?.children[1]
  if (!who || !arm || !bubble) return
  who.position.y = -TALL[kind] * (1 - hello) + Math.sin(t * 1.3) * 0.025 * hello
  who.rotation.set(0, lookAt * hello, Math.sin(t * 0.9) * 0.07 * hello)
  arm.rotation.z = -0.55 + Math.sin(t * 3.1) * 0.38 * hello
  bubble.position.y = TALL[kind] + 0.2
  const seen = Math.max(0, (hello - 0.7) / 0.3)
  bubble.visible = seen > 0
  const sprite = bubble as unknown as { material: SpriteMaterial }
  sprite.material.opacity = seen
}
const POSES = { bean: poseAs('bean'), stalk: poseAs('stalk'), puff: poseAs('puff') }

function helloTexture(): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256; canvas.height = 128
  const g = canvas.getContext('2d')
  if (g) {
    g.fillStyle = '#f3ebe6'
    g.beginPath(); g.roundRect(10, 8, 236, 88, 44); g.fill()
    g.beginPath(); g.moveTo(112, 90); g.lineTo(128, 120); g.lineTo(144, 90); g.fill()
    g.fillStyle = '#26252c'; g.font = '400 54px Marcellus, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.fillText('hello', 128, 52)
  }
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  return t
}

const makeBoulder = (): BufferGeometry => shape(new SphereGeometry(1, 18, 13), (x, y, z) => {
  const k = 0.82 + 0.36 * layered(x * 0.9 + 4, y * 0.9 + 4, z * 0.9 + 4, 2)
  return [x * k, y * k * 0.62, z * k * 0.75]
})

/** The stones the aliens hide behind, drawn together. */
function Boulders({ trail, spots }: { readonly trail: Trail; readonly spots: readonly Spot<Kind>[] }) {
  const mesh = useRef<InstancedMesh>(null)
  const boulder = useResource(makeBoulder)
  useLayoutEffect(() => {
    const at = new Matrix4(), turn = new Quaternion(), up = new Vector3(0, 1, 0), size = new Vector3(0.72, 0.55, 0.5)
    spots.forEach((spot, i) => {
      const z = 0.72 - spot.ahead, x = trail.x(-spot.ahead) + spot.side - Math.sign(spot.side) * 0.35
      mesh.current?.setMatrixAt(i, at.compose(new Vector3(x, trail.height(x, z) + 0.08, z), turn.setFromAxisAngle(up, spot.phase), size))
    })
    mesh.current?.computeBoundingSphere()
  }, [trail, spots])
  return <instancedMesh ref={mesh} args={[boulder, undefined, spots.length]}><meshLambertMaterial color="#5f6c98" /></instancedMesh>
}

export function Aliens({ clock, trail, length }: { readonly clock: RefObject<SceneClock>; readonly trail: Trail; readonly length: number }) {
  const bodies: Record<Kind, BufferGeometry> = { bean: useResource(beanBody), stalk: useResource(stalkBody), puff: useResource(puffBody) }
  const arms: Record<Kind, BufferGeometry> = { bean: useResource(beanArm), stalk: useResource(stalkArm), puff: useResource(puffArm) }
  const hello = useResource(helloTexture)
  const [spots] = useState(() => placeAlong(47, KINDS, 14, 13, length, 2.9, 4.8))
  return (
    <>
      <Boulders trail={trail} spots={spots} />
      {spots.map((spot) => (
        <Creature key={spot.ahead} clock={clock} trail={trail} spot={spot} notices={15} size={SIZE[spot.kind]} pose={POSES[spot.kind]}>
          <group>
            <mesh geometry={bodies[spot.kind]}><meshLambertMaterial vertexColors emissive="#2b2744" /></mesh>
            <mesh geometry={arms[spot.kind]} position={SHOULDER[spot.kind]}><meshLambertMaterial vertexColors emissive="#2b2744" /></mesh>
          </group>
          <sprite scale={[0.8, 0.4, 1]} visible={false}><spriteMaterial map={hello} transparent opacity={0} depthWrite={false} /></sprite>
        </Creature>
      ))}
    </>
  )
}
