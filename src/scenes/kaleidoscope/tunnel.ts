import { BackSide, DoubleSide, Group, IcosahedronGeometry, Mesh, ShaderMaterial, type BufferGeometry, type InstancedBufferGeometry } from 'three'
import { SHELLS, type Design, type Layers, type Shell } from '../../lib/kaleidoscope/kaleidoscope'
import type { TunnelMotion } from '../../lib/kaleidoscope/motion'
import { formGeometry, instanced, rowsWithin } from './geometry'
import { FACETED, depthFragment, fieldFragment, fieldVertex, fragmentShader, vertexShader } from './shaders'

export type Quality = 'rich' | 'light'
/** How far the tunnel can be seen, in metres. The lowest is only used when a headset cannot keep up. */
export const RANGE: Record<Quality, number> = { rich: 48, light: 30 }
export const LEAST_RANGE = 19

const PHASES = [0, 37, 81] as const
/** Forms are flat against a plane at the shell's radius, wide enough to just meet their neighbours. */
const halfWidth = (s: Shell): number => s.radius * Math.tan(Math.PI / s.symmetry) * 1.06

/** One shell. It draws depth first and colour second, so a form's own back never shows through its front. */
class ShellMeshes {
  readonly group = new Group()
  private readonly uniforms
  private geometry: InstancedBufferGeometry | null = null
  private materials: ShaderMaterial[] = []
  private built = ''

  constructor(private readonly shell: Shell, private readonly order: number, phase: number) {
    const u = (value: number) => ({ value })
    this.uniforms = {
      uTime: u(0), uOffset: u(0), uRow: u(0), uAngle: u(0), uPhase: u(phase), uRadius: u(shell.radius), uDepth: u(shell.depth), uHalf: u(halfWidth(shell)),
      uLength: u(shell.length), uSpacing: u(shell.spacing), uSymmetry: u(shell.symmetry), uRange: u(RANGE.rich), uOpacity: u(1), uPresence: u(1),
    }
  }

  show(design: Design, transparency: number, quality: Quality): void {
    this.uniforms.uOpacity.value = 1 - transparency / 100
    this.group.visible = transparency < 100
    if (this.built === design + quality) return
    this.free()
    this.built = design + quality
    const form: BufferGeometry = formGeometry(design, quality === 'rich')
    this.geometry = instanced(form, rowsWithin(RANGE[quality], this.shell.spacing, this.shell.length), this.shell.symmetry)
    const defines = { ...(FACETED[design] ? { FACETED: '' } : {}), ...(design === 'violet' ? { ROUND: '' } : {}) }
    const depth = new ShaderMaterial({
      uniforms: this.uniforms, vertexShader: vertexShader(design), fragmentShader: depthFragment, defines: { ...defines, DEPTH_ONLY: '' }, side: DoubleSide, colorWrite: false, transparent: true,
    })
    const color = new ShaderMaterial({
      uniforms: this.uniforms, vertexShader: vertexShader(design), fragmentShader: fragmentShader(design), defines, side: DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true,
    })
    this.materials = [depth, color]
    this.materials.forEach((material, i) => {
      const mesh = new Mesh(this.geometry ?? undefined, material)
      mesh.frustumCulled = false
      mesh.renderOrder = this.order * 2 + i
      this.group.add(mesh)
    })
  }

  place(time: number, m: TunnelMotion['shells'][number], range: number, presence: number): void {
    const u = this.uniforms
    u.uTime.value = time; u.uOffset.value = m.offset; u.uRow.value = m.row; u.uAngle.value = m.angle; u.uRange.value = range; u.uPresence.value = presence
    if (this.geometry) this.geometry.instanceCount = rowsWithin(range, this.shell.spacing, this.shell.length) * this.shell.symmetry
  }

  free(): void {
    this.group.clear()
    this.geometry?.dispose()
    this.materials.forEach((m) => m.dispose())
    this.materials = []
    this.geometry = null
    this.built = ''
  }
}

/** The whole tunnel, running along its own Z axis with the person at the origin. It knows nothing about sessions or React. */
export class Tunnel {
  readonly object = new Group()
  private readonly shells: readonly [ShellMeshes, ShellMeshes, ShellMeshes]
  private readonly field: Mesh<IcosahedronGeometry, ShaderMaterial>

  constructor() {
    // Drawn from the farthest shell to the nearest, so each one shows through those in front of it.
    const shell = (i: 0 | 1 | 2): ShellMeshes => new ShellMeshes(SHELLS[i], 2 - i, PHASES[i])
    this.shells = [shell(0), shell(1), shell(2)]
    this.field = new Mesh(new IcosahedronGeometry(300, 4), new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPresence: { value: 1 } }, vertexShader: fieldVertex, fragmentShader: fieldFragment, side: BackSide, depthWrite: false,
    }))
    this.field.renderOrder = -10
    this.field.frustumCulled = false
    this.object.add(this.field, ...this.shells.map((s) => s.group))
  }

  show(layers: Layers, quality: Quality): void {
    this.shells.forEach((s, i) => { const l = layers[i]; if (l) s.show(l.design, l.transparency, quality) })
  }

  place(m: TunnelMotion, range: number, presence: number): void {
    this.shells.forEach((s, i) => { const at = m.shells[i]; if (at) s.place(m.time, at, range, presence) })
    const u = this.field.material.uniforms
    if (u.uTime && u.uPresence) { u.uTime.value = m.time; u.uPresence.value = presence }
  }

  dispose(): void {
    this.shells.forEach((s) => s.free())
    this.field.geometry.dispose()
    this.field.material.dispose()
  }
}
