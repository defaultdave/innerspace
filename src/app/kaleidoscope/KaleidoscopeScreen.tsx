import { useCallback, useEffect, useRef, useState } from 'react'
import { remainingLabel } from '../../lib/session/session'
import type { Settings } from '../../lib/settings/settings'
import app from '../App.module.css'
import { session, useSession } from '../session'
import { TunnelControls } from './TunnelControls'
import css from './Kaleidoscope.module.css'

interface KaleidoscopeScreenProps {
  readonly settings: Settings
  readonly soundBlocked: boolean
  readonly onSettings: (change: Partial<Settings>) => void
  readonly onEnd: () => void
}

/** A press that ends this close to where it began is a tap. Anything longer is looking around. */
const TAP_PIXELS = 8

/** Brings the controls back on a tap or Escape. Dragging and the arrow keys leave them away. */
function useReturn(hidden: boolean, show: () => void): void {
  useEffect(() => {
    if (!hidden) return
    let from: { x: number; y: number; far: boolean } | null = null
    const down = (e: PointerEvent): void => { from = { x: e.clientX, y: e.clientY, far: false } }
    const move = (e: PointerEvent): void => { if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > TAP_PIXELS) from.far = true }
    const up = (): void => { if (from && !from.far) show(); from = null }
    const cancel = (): void => { from = null }
    const key = (e: KeyboardEvent): void => { if (e.code === 'Escape') show() }
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
    }
  }, [hidden, show])
}

export function KaleidoscopeScreen({ settings, soundBlocked, onSettings, onEnd }: KaleidoscopeScreenProps) {
  const paused = useSession((s) => s.phase) === 'paused'
  const interrupted = useSession((s) => s.pauseReason) === 'interrupted'
  const time = useSession(remainingLabel)
  const [hidden, setHidden] = useState(false)
  const [adjusting, setAdjusting] = useState(false)
  const comeBack = useCallback(() => setHidden(false), [])
  const main = useRef<HTMLButtonElement>(null)
  // Someone returning to a paused tab must be able to see how to carry on.
  const away = hidden && !interrupted
  useReturn(away, comeBack)
  useEffect(() => { if (!away) main.current?.focus() }, [away])
  useEffect(() => { if (interrupted) setHidden(false) }, [interrupted])

  const { sound } = settings
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      const onControl = e.target instanceof HTMLElement && e.target.closest('button, input, select, summary') !== null
      if (e.code === 'Escape' && !away) setAdjusting(false)
      else if (e.code === 'KeyM' && !(e.target instanceof HTMLInputElement && e.target.type === 'text')) onSettings({ sound: !sound })
      else if (e.code === 'Space' && !onControl) { e.preventDefault(); if (session.getState().phase === 'paused') session.resume(); else session.pause('user') }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [away, onSettings, sound])

  if (away) return null
  return (
    <main className={css.view}>
      {soundBlocked && sound && <p className={`${app.note} ${css.passive}`} role="status">Sound is unavailable in this browser. The session carries on without it.</p>}
      <div className={css.above}>
        {adjusting && <Sheet title="Adjust" settings={settings} onSettings={onSettings} onClose={() => { setAdjusting(false); main.current?.focus() }} />}
      </div>
      <section className={app.bar} aria-label="Session controls">
        <div className={app.time} role="timer" aria-live="off">{paused ? `Paused, ${time} left` : `${time} left`}</div>
        <button ref={main} type="button" className={app.primary} onClick={() => (paused ? session.resume() : session.pause('user'))}>{paused ? 'Resume' : 'Pause'}</button>
        <button type="button" className={app.plain} onClick={() => onSettings({ sound: !sound })}>{sound ? 'Mute' : 'Unmute'}</button>
        <button type="button" className={app.plain} aria-expanded={adjusting} onClick={() => setAdjusting((a) => !a)}>Adjust</button>
        <button type="button" className={app.plain} onClick={() => { setAdjusting(false); setHidden(true) }}>Hide</button>
        <button type="button" className={app.plain} onClick={onEnd}>End Session</button>
      </section>
    </main>
  )
}

interface SheetProps { readonly title: string; readonly settings: Settings; readonly onSettings: (change: Partial<Settings>) => void; readonly onClose: () => void }

/** The tunnel's settings beside the tunnel itself, so every change can be seen as it is made. */
export function Sheet({ title, settings, onSettings, onClose }: SheetProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus() }, [])
  return (
    <section className={css.sheet} aria-label={title}>
      <header><h2 ref={heading} tabIndex={-1}>{title}</h2><button type="button" className={app.primary} onClick={onClose}>Done</button></header>
      <TunnelControls settings={settings} onSettings={onSettings} />
    </section>
  )
}
