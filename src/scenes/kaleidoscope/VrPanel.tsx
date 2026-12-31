import { useFrame, useThree } from '@react-three/fiber'
import { useXR } from '@react-three/xr'
import { useEffect, useRef, type RefObject } from 'react'
import {
  BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3, type Material, type Object3D,
} from 'three'
import { session } from '../../app/session'
import { PANEL, buttonAt, panelPage, type Box, type PanelAction, type PanelButton, type PanelPage, type PanelState } from '../../lib/kaleidoscope/panel'
import type { LayerIndex } from '../../lib/kaleidoscope/kaleidoscope'
import { remainingLabel } from '../../lib/session/session'
import type { Settings } from '../../lib/settings/settings'
import { ACCENT, BODY, INK, PAPER, TITLE } from '../../xr/VrControls'
import { showUsualPointers } from '../../xr/store'
import { leaveVr } from '../../xr/useVr'
import { arrivalPose, meetPanel, panelPose, readingPose, type Pose } from './pose'

type Hand = 'left' | 'right'
const BEAM: Record<Hand, string> = { left: '#6fe0dc', right: '#ffb375' }
/** Right B in the WebXR standard gamepad mapping. */
const B = 5
const METRES = 0.001

const font = (size: number, weight = 400, family = BODY): string => `${weight} ${size}px ${family}`

function drawButton(g: CanvasRenderingContext2D, b: PanelButton): void {
  const solid = b.look !== 'plain'
  g.beginPath(); g.roundRect(b.x, b.y, b.w, b.h, 14)
  g.fillStyle = solid ? ACCENT : '#3b3845'; g.fill()
  g.fillStyle = solid ? INK : PAPER
  g.textAlign = 'center'; g.textBaseline = 'middle'
  let size = 40
  do g.font = font(size--, solid ? 600 : 400); while (g.measureText(b.text).width > b.w - 24 && size > 22)
  g.fillText(b.text, b.x + b.w / 2, b.y + b.h / 2 + 2)
}

function drawPage(g: CanvasRenderingContext2D, page: PanelPage): void {
  g.clearRect(0, 0, PANEL.width, PANEL.height)
  g.beginPath(); g.roundRect(2, 2, PANEL.width - 4, PANEL.height - 4, 34); g.fillStyle = INK; g.fill()
  g.textBaseline = 'middle'
  for (const t of page.texts) {
    g.fillStyle = t.size === 'label' ? '#cfc5c8' : PAPER
    g.textAlign = t.size === 'label' ? 'left' : 'center'
    g.font = t.size === 'title' ? font(76, 400, TITLE) : font(t.size === 'value' ? 40 : 30)
    g.fillText(t.text, t.size === 'label' ? t.x : t.x + t.w / 2, t.y + t.h / 2)
  }
  page.buttons.forEach((b) => drawButton(g, b))
}

function surface(w: number, h: number): { g: CanvasRenderingContext2D; texture: CanvasTexture } {
  const canvas = document.createElement('canvas')
  canvas.width = w; canvas.height = h
  const g = canvas.getContext('2d')
  if (!g) throw new Error('This browser cannot draw the panel.')
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return { g, texture }
}

const flat = (options: ConstructorParameters<typeof MeshBasicMaterial>[0]): MeshBasicMaterial =>
  new MeshBasicMaterial({ transparent: true, toneMapped: false, fog: false, depthWrite: false, ...options })

interface Pointer { readonly handle: Mesh; readonly beam: Mesh; readonly dot: Group; readonly glow: Mesh<PlaneGeometry, MeshBasicMaterial>; over: PanelButton | null }

/** Everything the panel puts in the world: the board, its clock, and for each hand a handle, a beam, a dot and a highlight. */
class PanelObjects {
  readonly root = new Group()
  readonly board = new Group()
  readonly pointers: Record<Hand, Pointer>
  private readonly face = surface(PANEL.width, PANEL.height)
  private readonly time = surface(460, 104)
  private readonly clock: Mesh<PlaneGeometry, MeshBasicMaterial>
  private drawn = ''
  private clockText = ''
  page: PanelPage | null = null

  constructor() {
    const plane = (w: number, h: number, material: MeshBasicMaterial, order: number): Mesh<PlaneGeometry, MeshBasicMaterial> => {
      const mesh = new Mesh(new PlaneGeometry(w * METRES, h * METRES), material)
      mesh.renderOrder = order
      return mesh
    }
    this.clock = plane(460, 104, flat({ map: this.time.texture }), 21)
    this.board.add(plane(PANEL.width, PANEL.height, flat({ map: this.face.texture }), 20), this.clock)
    const pointer = (hand: Hand): Pointer => {
      const color = BEAM[hand]
      const handle = new Mesh(new BoxGeometry(0.022, 0.022, 0.11).translate(0, 0, 0.055), flat({ color, opacity: 0.55 }))
      const beam = new Mesh(new CylinderGeometry(0.0016, 0.0028, 1, 8, 1, true).translate(0, 0.5, 0).rotateX(-Math.PI / 2), flat({ color, opacity: 0.8 }))
      const dot = new Group()
      const disc = (r: number, fill: string, order: number): void => { const m = new Mesh(new CircleGeometry(r, 28), flat({ color: fill, depthTest: false })); m.renderOrder = order; dot.add(m) }
      disc(0.0155, '#0b0a10', 24); disc(0.012, color, 25); disc(0.0075, '#ffffff', 26)
      const glow = new Mesh(new PlaneGeometry(1, 1), flat({ color, opacity: 0.34 }))
      handle.renderOrder = beam.renderOrder = 23; glow.renderOrder = 22
      this.board.add(glow)
      this.root.add(handle, beam, dot)
      return { handle, beam, dot, glow, over: null }
    }
    this.pointers = { left: pointer('left'), right: pointer('right') }
    this.root.add(this.board)
    this.root.name = 'kaleidoscope-panel'
  }

  private at(mesh: Object3D, box: Box, lift: number): void {
    mesh.position.set((box.x + box.w / 2 - PANEL.width / 2) * METRES, (PANEL.height / 2 - box.y - box.h / 2) * METRES, lift)
  }

  /** Redraws only when what it says has changed. */
  update(state: PanelState, clock: string): void {
    const key = JSON.stringify([state.view, state.layer, state.phase, state.settings])
    if (key !== this.drawn || !this.page) {
      this.drawn = key
      this.page = panelPage(state)
      drawPage(this.face.g, this.page)
      this.face.texture.needsUpdate = true
      this.clock.visible = this.page.clock !== null
      if (this.page.clock) this.at(this.clock, this.page.clock, 0.001)
    }
    if (this.page.clock && clock !== this.clockText) {
      this.clockText = clock
      const { g, texture } = this.time
      g.clearRect(0, 0, 460, 104)
      g.fillStyle = PAPER; g.font = font(56, 400, TITLE); g.textAlign = 'left'; g.textBaseline = 'middle'
      g.fillText(clock, 0, 54)
      texture.needsUpdate = true
    }
  }

  setPose(pose: Pose): void { this.board.position.copy(pose.position); this.board.quaternion.copy(pose.quaternion) }
  get pose(): Pose { return this.board }

  /** Points one hand. The dot, the highlight and the choice all come from this single meeting point. */
  point(hand: Hand, ray: { from: Vector3; quaternion: Quaternion } | null): void {
    const p = this.pointers[hand]
    p.over = null
    p.handle.visible = p.beam.visible = ray !== null
    p.dot.visible = p.glow.visible = false
    if (!ray || !this.page) return
    const direction = new Vector3(0, 0, -1).applyQuaternion(ray.quaternion)
    const hit = meetPanel(ray.from, direction, this.pose, PANEL)
    p.handle.position.copy(ray.from); p.handle.quaternion.copy(ray.quaternion)
    p.beam.position.copy(ray.from); p.beam.quaternion.copy(ray.quaternion)
    p.beam.scale.set(1, 1, hit ? hit.distance : 1.2)
    if (!hit) return
    p.dot.visible = true
    p.dot.position.copy(ray.from).addScaledVector(direction, hit.distance)
    p.dot.quaternion.copy(this.board.quaternion)
    p.over = buttonAt(this.page, hit.x, hit.y)
    if (!p.over) return
    p.glow.visible = true
    p.glow.scale.set(p.over.w * METRES, p.over.h * METRES, 1)
    this.at(p.glow, p.over, 0.002)
  }

  dispose(): void {
    this.root.traverse((o) => { if (o instanceof Mesh) { (o.geometry as { dispose: () => void }).dispose(); (o.material as Material).dispose() } })
    this.face.texture.dispose()
    this.time.texture.dispose()
  }
}

interface VrPanelProps { readonly settings: Settings; readonly onSettings: (change: Partial<Settings>) => void; readonly tunnel: RefObject<Group | null> }

/** Kaleidoscope's controls in VR. It handles its own pointing, so it must be the only thing listening to the triggers. */
export function VrPanel(props: VrPanelProps) {
  const headset = useXR((s) => s.session)
  return headset ? <OpenPanel key={props.settings.world} headset={headset} {...props} /> : null
}

function OpenPanel({ settings, onSettings, tunnel, headset }: VrPanelProps & { readonly headset: XRSession }) {
  const gl = useThree((s) => s.gl), scene = useThree((s) => s.scene)
  const latest = useRef({ settings, onSettings })
  useEffect(() => { latest.current = { settings, onSettings } }, [settings, onSettings])
  const objects = useRef<PanelObjects | null>(null)
  const state = useRef({ visible: true, view: 'main' as PanelState['view'], layer: 0 as LayerIndex, placed: false, waited: 0, bDown: false })
  const head = useRef<Pose>({ position: new Vector3(), quaternion: new Quaternion() })

  useEffect(() => {
    const made = new PanelObjects(), s = state.current
    objects.current = made
    made.root.visible = false
    scene.add(made.root)
    // The app's usual hand rays and models would stay on screen when the panel is hidden, so they step aside here.
    showUsualPointers(false)

    const act = (a: PanelAction): void => {
      switch (a.type) {
        case 'pause': session.pause('user'); break
        case 'resume': session.resume(); break
        case 'end': session.end(); leaveVr(); break
        case 'return': leaveVr(); break
        case 'hide': s.visible = false; break
        case 'view': s.view = a.view; break
        case 'layer': s.layer = a.layer; break
        case 'change': latest.current.onSettings(a.change); break
      }
    }
    const press = (e: XRInputSourceEvent): void => {
      if (!s.placed) return
      if (!s.visible) {
        // The press that brings the panel back does only that.
        s.visible = true
        const from = tunnel.current
        if (from) made.setPose(panelPose(readingPose(head.current, from.quaternion)))
        return
      }
      const over = made.pointers[e.inputSource.handedness === 'left' ? 'left' : 'right'].over
      if (over) act(over.action)
    }
    headset.addEventListener('selectstart', press)
    return () => {
      headset.removeEventListener('selectstart', press)
      showUsualPointers(true)
      scene.remove(made.root)
      made.dispose()
      objects.current = null
    }
  }, [scene, headset, tunnel])

  useFrame((_, delta, frame) => {
    const o = objects.current, s = state.current, anchor = tunnel.current, space = gl.xr.getReferenceSpace()
    if (!o || !anchor || !frame || !space) return
    const viewer = frame.getViewerPose(space)
    if (viewer) {
      const { position: p, orientation: q } = viewer.transform
      head.current.position.set(p.x, p.y, p.z)
      head.current.quaternion.set(q.x, q.y, q.z, q.w)
    }
    const recenter = (pose: Pose): void => {
      anchor.position.copy(pose.position); anchor.quaternion.copy(pose.quaternion)
      o.setPose(panelPose(pose))
    }
    if (!s.placed && viewer) {
      // The first poses can arrive before tracking has settled.
      s.waited += delta
      if (!viewer.emulatedPosition || s.waited > 1) { recenter(arrivalPose(head.current)); s.placed = true }
    }
    let b = false
    const rays: Record<Hand, { from: Vector3; quaternion: Quaternion } | null> = { left: null, right: null }
    for (const source of headset.inputSources) {
      if (source.handedness === 'right' && source.gamepad?.mapping === 'xr-standard' && source.gamepad.buttons[B]?.pressed) b = true
      if (source.targetRayMode !== 'tracked-pointer') continue
      const ray = frame.getPose(source.targetRaySpace, space)
      if (!ray) continue
      const { position: p, orientation: q } = ray.transform
      rays[source.handedness === 'left' ? 'left' : 'right'] = { from: new Vector3(p.x, p.y, p.z), quaternion: new Quaternion(q.x, q.y, q.z, q.w) }
    }
    // Only the moment of pressing counts. Holding B does nothing more.
    if (b && !s.bDown && s.placed && viewer) recenter({ position: head.current.position.clone(), quaternion: head.current.quaternion.clone() })
    s.bDown = b

    const now = session.getState()
    o.update({ view: s.view, layer: s.layer, phase: now.phase, settings: latest.current.settings }, now.phase === 'paused' ? `Paused, ${remainingLabel(now)}` : `${remainingLabel(now)} left`)
    o.root.visible = s.visible && s.placed
    o.point('left', o.root.visible ? rays.left : null)
    o.point('right', o.root.visible ? rays.right : null)
  }, -2)
  return null
}
