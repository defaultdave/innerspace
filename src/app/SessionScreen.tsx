import { useEffect, useRef } from 'react'
import { remainingLabel } from '../lib/session/session'
import { MOTION_NAMES, motionIn, motionsFor, type Settings } from '../lib/settings/settings'
import css from './App.module.css'
import { session, useSession } from './session'

interface SessionScreenProps {
  readonly settings: Settings
  readonly soundBlocked: boolean
  readonly onSettings: (change: Partial<Settings>) => void
  readonly onEnd: () => void
}

const toggle = (): void => { if (session.getState().phase === 'paused') session.resume(); else session.pause('user') }

export function SessionScreen({ settings, soundBlocked, onSettings, onEnd }: SessionScreenProps) {
  const paused = useSession((s) => s.phase) === 'paused'
  const time = useSession(remainingLabel)
  const main = useRef<HTMLButtonElement>(null)
  useEffect(() => { main.current?.focus() }, [])

  const { sound, volume } = settings
  const motion = motionIn(settings), motions = motionsFor(settings.world)
  const nextMotion = motions[(motions.indexOf(motion) + 1) % motions.length] ?? 'still'
  useEffect(() => {
    const press = (e: KeyboardEvent): void => {
      const onControl = e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement
      if (e.code === 'Escape') onEnd()
      else if (e.code === 'KeyM') onSettings({ sound: !sound })
      else if (e.code === 'Space' && !onControl) { e.preventDefault(); toggle() }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [onEnd, onSettings, sound])

  return (
    <main className={`${css.over} ${paused ? css.dim : ''}`}>
      <div className={css.message} role="status">
        {paused && <><h1>Paused</h1><p>Take as long as you like.</p></>}
        {soundBlocked && sound && <p className={css.note}>Sound is unavailable in this browser. The session carries on without it.</p>}
      </div>
      <section className={css.bar} aria-label="Session controls">
        <div className={css.time} role="timer" aria-live="off">{time} left</div>
        <button ref={main} type="button" className={css.primary} onClick={toggle}>{paused ? 'Resume' : 'Pause'}</button>
        <button type="button" className={css.plain} onClick={() => onSettings({ motion: nextMotion })}>Motion: {MOTION_NAMES[motion]}</button>
        <button type="button" className={css.plain} onClick={() => onSettings({ sound: !sound })}>{sound ? 'Mute' : 'Turn sound on'}</button>
        {sound && (
          <label className={css.volume}>
            <span className={css.hidden}>Volume</span>
            <input type="range" min={0} max={100} value={Math.round(volume * 100)} onChange={(e) => onSettings({ volume: Number(e.target.value) / 100 })} />
          </label>
        )}
        <button type="button" className={css.plain} onClick={onEnd}>End session</button>
      </section>
    </main>
  )
}
