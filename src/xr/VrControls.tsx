import { useEffect, useMemo, useRef, useState } from 'react'
import { CanvasTexture, SRGBColorSpace } from 'three'

export const INK = '#26252c', PAPER = '#f3ebe6', ACCENT = '#ecd9cf', EDGE = '#a79fae'
export const BODY = '"Hanken Grotesk", sans-serif', TITLE = 'Marcellus, serif'
const PIXELS_PER_METRE = 1400

export interface LabelLook {
  readonly ink: string
  readonly font: string
  readonly fill?: string | undefined
  readonly line?: string | undefined
  readonly align?: 'left' | 'center' | undefined
  /** Fills part of the background from the left, 0 to 1. */
  readonly level?: number | undefined
}

function draw(canvas: HTMLCanvasElement, w: number, h: number, text: string, look: LabelLook): void {
  canvas.width = Math.round(w * PIXELS_PER_METRE)
  canvas.height = Math.round(h * PIXELS_PER_METRE)
  const g = canvas.getContext('2d')
  if (!g) return
  const inset = 5
  if (look.fill) {
    g.beginPath()
    g.roundRect(inset, inset, canvas.width - inset * 2, canvas.height - inset * 2, 14)
    g.fillStyle = look.fill
    g.fill()
    if (look.level !== undefined) {
      g.save(); g.clip(); g.fillStyle = 'rgba(236,217,207,0.32)'; g.fillRect(0, 0, canvas.width * look.level, canvas.height); g.restore()
    }
    if (look.line) { g.strokeStyle = look.line; g.lineWidth = 4; g.stroke() }
  }
  g.fillStyle = look.ink
  g.font = look.font
  g.textBaseline = 'middle'
  g.textAlign = look.align ?? 'center'
  g.fillText(text, look.align === 'left' ? 4 : canvas.width / 2, canvas.height / 2 + 2)
}

/** The shape and surface of a flat sign. The canvas is redrawn only when its words or look change. */
export function Label({ w, h, text, look }: { readonly w: number; readonly h: number; readonly text: string; readonly look: LabelLook }) {
  const { fill, ink, line, font, align, level } = look
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    draw(canvas, w, h, text, { fill, ink, line, font, align, level })
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 4
    return t
  }, [w, h, text, fill, ink, line, font, align, level])
  useEffect(() => () => texture.dispose(), [texture])
  return <><planeGeometry args={[w, h]} /><meshBasicMaterial map={texture} transparent toneMapped={false} fog={false} depthWrite={false} /></>
}

interface VrButtonProps {
  readonly at: readonly [number, number]
  readonly w: number
  readonly h?: number
  readonly text: string
  readonly primary?: boolean
  readonly on?: boolean
  readonly press: () => void
}

export function VrButton({ at, w, h = 0.066, text, primary = false, on = false, press }: VrButtonProps) {
  const [over, setOver] = useState(false)
  const solid = primary || on
  const look: LabelLook = {
    ink: solid ? INK : PAPER,
    fill: solid ? ACCENT : over ? '#45424f' : INK,
    line: over ? '#ffffff' : solid ? ACCENT : EDGE,
    font: `${solid ? 600 : 400} ${primary ? 42 : 36}px ${BODY}`,
  }
  return (
    <mesh position={[at[0], at[1], over ? 0.014 : 0.006]} renderOrder={12}
      onClick={(e) => { e.stopPropagation(); press() }} onPointerOver={() => setOver(true)} onPointerOut={() => setOver(false)}>
      <Label w={w} h={h} text={text} look={look} />
    </mesh>
  )
}

interface VrSliderProps { readonly at: readonly [number, number]; readonly w: number; readonly value: number; readonly set: (v: number) => void }

export function VrVolume({ at, w, value, set }: VrSliderProps) {
  const held = useRef(false)
  const take = (x: number | undefined): void => { if (x !== undefined) set(Math.round(Math.min(1, Math.max(0, x)) * 20) / 20) }
  return (
    <mesh position={[at[0], at[1], 0.006]} renderOrder={12}
      onPointerDown={(e) => { e.stopPropagation(); held.current = true; take(e.uv?.x) }}
      onPointerMove={(e) => { if (held.current) take(e.uv?.x) }}
      onPointerUp={() => { held.current = false }} onPointerOut={() => { held.current = false }}>
      <Label w={w} h={0.066} text={`Volume ${Math.round(value * 100)}%`} look={{ ink: PAPER, fill: INK, line: EDGE, font: `400 32px ${BODY}`, level: value }} />
    </mesh>
  )
}
