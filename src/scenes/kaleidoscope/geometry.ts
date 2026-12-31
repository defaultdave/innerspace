import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry } from 'three'
import type { Design } from '../../lib/kaleidoscope/kaleidoscope'

/** Each vertex carries (u, v, part). The shader turns that into a petal, a ribbon and so on. */
type Point = readonly [number, number, number]

function fromTriangles(points: readonly Point[], index: readonly number[]): BufferGeometry {
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(points.flat()), 3))
  g.setIndex([...index])
  return g
}

/** Flat sheets, one per part, from -1 to 1 across and along. */
function sheets(across: number, along: number, parts: number): BufferGeometry {
  const points: Point[] = [], index: number[] = []
  // Later parts sit nearer the person, so they come first and hide what is behind them early.
  for (let part = parts - 1; part >= 0; part--) {
    const first = points.length, wide = across + 1
    for (let j = 0; j <= along; j++) for (let i = 0; i <= across; i++) points.push([(i / across) * 2 - 1, (j / along) * 2 - 1, part])
    for (let j = 0; j < along; j++) for (let i = 0; i < across; i++) {
      const a = first + j * wide + i
      index.push(a, a + 1, a + wide, a + 1, a + wide + 1, a + wide)
    }
  }
  return fromTriangles(points, index)
}

/** Round sheets: u is the angle from -1 to 1 and v the distance from the middle, 0 to 1. */
function discs(spokes: number, rings: number, parts: number): BufferGeometry {
  const points: Point[] = [], index: number[] = []
  for (let part = 0; part < parts; part++) {
    const first = points.length, wide = spokes + 1
    for (let j = 0; j <= rings; j++) for (let i = 0; i <= spokes; i++) points.push([(i / spokes) * 2 - 1, j / rings, part])
    for (let j = 0; j < rings; j++) for (let i = 0; i < spokes; i++) {
      const a = first + j * wide + i
      index.push(a, a + 1, a + wide, a + 1, a + wide + 1, a + wide)
    }
  }
  return fromTriangles(points, index)
}

/** A cut stone, as rings from the flat front to the ridge at the back. v carries the distance back, plus 10 for each stone. */
function gems(stones: number): BufferGeometry {
  const around = 8
  const ring = (size: number, bevel: number, back: number, stone: number): Point[] => Array.from({ length: around }, (_, i) => {
    const a = (i / around) * Math.PI * 2, corner = i % 2 === 0
    const reach = size * (corner ? 1 : bevel)
    return [Math.sin(a) * reach, Math.cos(a) * reach, back + stone * 10]
  })
  const points: Point[] = [], index: number[] = []
  for (let stone = 0; stone < stones; stone++) {
    const first = points.length
    const rings = [ring(0.36, 0.86, 0.04, stone), ring(0.7, 0.86, 0.2, stone), ring(1, 0.8, 0.46, stone), ring(0.3, 0.8, 0.98, stone)]
    points.push(...rings.flat())
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < around; i++) {
      const a = first + r * around + i, b = first + r * around + ((i + 1) % around)
      if (i % 2) index.push(a, b, a + around, b, b + around, a + around)
      else index.push(a, b, b + around, a, b + around, a + around)
    }
    for (const cap of [0, (rings.length - 1) * around]) for (let i = 1; i < around - 1; i++) index.push(first + cap, first + cap + i, first + cap + i + 1)
  }
  return fromTriangles(points, index)
}

export function formGeometry(design: Design, rich: boolean): BufferGeometry {
  switch (design) {
    case 'rose': return rich ? sheets(14, 28, 3) : sheets(6, 12, 3)
    case 'teal': return gems(3)
    case 'gold': return rich ? sheets(6, 64, 3) : sheets(2, 30, 3)
    // Two columns for each fold of the fan, so every crease falls on an edge.
    case 'jade': return rich ? sheets(36, 14, 2) : sheets(18, 6, 2)
    case 'violet': return rich ? discs(72, 10, 4) : discs(24, 2, 4)
  }
}

/** Rows that can be seen within `range` metres, nearest first, so the front of a shell is always drawn before the back. */
export function rowsWithin(range: number, spacing: number, length: number): number {
  return 2 * Math.ceil((range + length / 2) / spacing) + 1
}

export function instanced(form: BufferGeometry, rows: number, symmetry: number): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry()
  g.setAttribute('position', form.getAttribute('position'))
  g.setIndex(form.getIndex())
  const cells = new Float32Array(rows * symmetry * 2)
  for (let r = 0, i = 0; r < rows; r++) {
    // 0, 1, -1, 2, -2 and so on, alternating ahead and behind.
    const slot = r % 2 ? (r + 1) / 2 : -r / 2
    for (let c = 0; c < symmetry; c++) { cells[i++] = slot; cells[i++] = c }
  }
  g.setAttribute('aCell', new InstancedBufferAttribute(cells, 2))
  g.instanceCount = rows * symmetry
  return g
}
