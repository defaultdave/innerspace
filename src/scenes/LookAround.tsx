import { useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'

const STEP = 0.06
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowLeft: [STEP, 0], ArrowRight: [-STEP, 0], ArrowUp: [0, STEP], ArrowDown: [0, -STEP],
}

/** Drag or arrow keys turn the view in the preview. The view never turns by itself. */
export function LookAround({ enabled, tilt = 0.12 }: { readonly enabled: boolean; readonly tilt?: number }) {
  const { camera, gl } = useThree()
  const view = useRef({ yaw: 0, pitch: tilt })
  useEffect(() => {
    const v = view.current, el = gl.domElement
    const apply = (): void => { camera.rotation.set(v.pitch, v.yaw, 0, 'YXZ') }
    v.yaw = 0; v.pitch = tilt; apply()
    if (!enabled) return
    const turn = (dx: number, dy: number): void => { v.yaw += dx; v.pitch = Math.min(1.3, Math.max(-1.2, v.pitch + dy)); apply() }
    let from: { x: number; y: number; id: number } | null = null
    const down = (e: PointerEvent): void => { from = { x: e.clientX, y: e.clientY, id: e.pointerId }; el.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent): void => {
      if (from?.id !== e.pointerId) return
      const k = 1.1 / el.clientHeight
      turn((e.clientX - from.x) * k, (e.clientY - from.y) * k)
      from = { x: e.clientX, y: e.clientY, id: e.pointerId }
    }
    const up = (): void => { from = null }
    const press = (e: KeyboardEvent): void => {
      const by = ARROWS[e.code]
      if (!by || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
      e.preventDefault()
      turn(by[0], by[1])
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    window.addEventListener('keydown', press)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      window.removeEventListener('keydown', press)
    }
  }, [camera, gl, enabled, tilt])
  return null
}
