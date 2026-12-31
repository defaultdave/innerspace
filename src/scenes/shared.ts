import { useEffect, useMemo } from 'react'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { BufferAttribute, BufferGeometry, CanvasTexture, Color, SphereGeometry, SRGBColorSpace } from 'three'

/** Builds a GPU resource once and frees it when its owner unmounts. */
export function useResource<T extends { dispose: () => void }>(make: () => T): T {
  // The factories below are module constants or depend on nothing, so one build per mount is right.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const resource = useMemo(make, [])
  useEffect(() => () => resource.dispose(), [resource])
  return resource
}

/** Repeatable random numbers, so a world looks the same on every visit. */
export function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t
export const smooth = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

function lattice(x: number, y: number, z: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/** Smooth noise from 0 to 1. */
export function noise(x: number, y: number, z = 0): number {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z)
  const u = smooth(x - xi), v = smooth(y - yi), w = smooth(z - zi)
  const row = (dy: number, dz: number): number => mix(lattice(xi, yi + dy, zi + dz), lattice(xi + 1, yi + dy, zi + dz), u)
  return mix(mix(row(0, 0), row(1, 0), v), mix(row(0, 1), row(1, 1), v), w)
}

export function layered(x: number, y: number, z = 0, octaves = 4): number {
  let sum = 0, size = 0.5, total = 0
  for (let i = 0; i < octaves; i++) { sum += size * noise(x, y, z); total += size; size /= 2; x *= 2.03; y *= 2.03; z *= 2.03 }
  return sum / total
}

/** Colours every vertex from its position. */
export function paint(geometry: BufferGeometry, colorAt: (x: number, y: number, z: number, out: Color) => void): BufferGeometry {
  const p = geometry.getAttribute('position')
  const data = new Float32Array(p.count * 3)
  const c = new Color()
  for (let i = 0; i < p.count; i++) { colorAt(p.getX(i), p.getY(i), p.getZ(i), c); c.toArray(data, i * 3) }
  geometry.setAttribute('color', new BufferAttribute(data, 3))
  return geometry
}

/** Moves every vertex. Joins the edges where a ball closes on itself, so the light has no seam there. */
export function shape(geometry: BufferGeometry, move: (x: number, y: number, z: number) => readonly [number, number, number]): BufferGeometry {
  geometry.deleteAttribute('uv')
  geometry.deleteAttribute('normal')
  const joined = mergeVertices(geometry)
  geometry.dispose()
  const p = joined.getAttribute('position')
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...move(p.getX(i), p.getY(i), p.getZ(i)))
  joined.computeVertexNormals()
  return joined
}

/** The inside of a very large painted sphere. Directions are unit length. */
export function skyDome(colorAt: (x: number, y: number, z: number, out: Color) => void): BufferGeometry {
  const r = 700
  return paint(new SphereGeometry(r, 80, 48), (x, y, z, c) => colorAt(x / r, y / r, z / r, c))
}

/** A round piece of ground, finer near the person and coarser far away. */
export function ground(radius: number, height: (x: number, z: number) => number, rings = 70, spokes = 120): BufferGeometry {
  const pos: number[] = [0, height(0, 0), 0], index: number[] = []
  for (let r = 1; r <= rings; r++) {
    const d = radius * (r / rings) ** 2
    for (let s = 0; s < spokes; s++) { const a = (s / spokes) * Math.PI * 2, x = Math.cos(a) * d, z = Math.sin(a) * d; pos.push(x, height(x, z), z) }
  }
  const at = (r: number, s: number): number => 1 + (r - 1) * spokes + (s % spokes)
  for (let s = 0; s < spokes; s++) index.push(0, at(1, s + 1), at(1, s))
  for (let r = 1; r < rings; r++) for (let s = 0; s < spokes; s++) index.push(at(r, s), at(r, s + 1), at(r + 1, s), at(r, s + 1), at(r + 1, s + 1), at(r + 1, s))
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setIndex(index)
  g.computeVertexNormals()
  return g
}

function canvasTexture(size: number, draw: (g: CanvasRenderingContext2D) => void): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const g = canvas.getContext('2d')
  if (!g) throw new Error('This browser cannot draw the textures a world needs.')
  draw(g)
  const t = new CanvasTexture(canvas)
  t.colorSpace = SRGBColorSpace
  return t
}

/** A soft round spot, for stars, glows and shadows. `core` is the fraction that stays solid. */
export const spotTexture = (core: number): CanvasTexture => canvasTexture(128, (g) => {
  const f = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  f.addColorStop(0, '#fff'); f.addColorStop(core, 'rgba(255,255,255,0.92)'); f.addColorStop(core + (1 - core) * 0.5, 'rgba(255,255,255,0.28)'); f.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = f; g.fillRect(0, 0, 128, 128)
})

/** A soft, uneven cloud. */
export const cloudTexture = (seed: number): CanvasTexture => canvasTexture(256, (g) => {
  const img = g.createImageData(256, 256)
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const dx = (x - 128) / 128, dy = (y - 128) / 128
    const edge = smooth(1 - Math.hypot(dx, dy) * 1.02)
    const n = layered(x / 58 + seed, y / 40 + seed, seed, 5)
    const i = (y * 256 + x) * 4
    img.data[i] = img.data[i + 1] = img.data[i + 2] = 255
    img.data[i + 3] = 255 * edge * smooth((n - 0.24) * 1.7)
  }
  g.putImageData(img, 0, 0)
})
