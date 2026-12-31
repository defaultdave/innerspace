import { Choices } from '../components/Choices'
import type { SessionMode } from '../lib/session/session'
import { DURATIONS, MOTION_NAMES, motionIn, motionsFor, type Settings } from '../lib/settings/settings'
import { WORLDS } from '../lib/worlds/worlds'
import type { VrSupport } from '../xr/useVr'
import css from './App.module.css'

interface LobbyProps {
  readonly settings: Settings
  readonly intention: string
  readonly vr: VrSupport
  readonly message: string | null
  readonly onSettings: (change: Partial<Settings>) => void
  readonly onIntention: (text: string) => void
  readonly onReset: () => void
  readonly onShape: () => void
  readonly onStart: (mode: SessionMode) => void
}

const NO_VR = 'This browser can’t open VR. You can still sit with any world in the preview, or open this page in your headset.'

export function Lobby({ settings, intention, vr, message, onSettings, onIntention, onReset, onShape, onStart }: LobbyProps) {
  const chosen = WORLDS.find((w) => w.id === settings.world)
  const note = message ?? (vr === 'no' ? NO_VR : null)
  return (
    <main className={css.lobby}>
      <header className={css.head}><h1>InnerSpace</h1><span>Choose somewhere to sit for a while.</span></header>
      <fieldset className={css.worlds}>
        <legend className={css.hidden}>World</legend>
        {WORLDS.map((w) => (
          <label key={w.id} className={css.world}>
            <input type="radio" name="world" checked={w.id === settings.world} onChange={() => onSettings({ world: w.id })} />
            <span className={css.arch} data-world={w.id}><img src={w.preview} alt="" width={1280} height={760} /></span>
            <span className={css.name}>{w.name}<span className={css.line}>{w.intention}</span></span>
          </label>
        ))}
      </fieldset>
      <div className={css.chosen} aria-hidden="true"><div className={css.name}>{chosen?.name}<span className={css.line}>{chosen?.intention}</span></div></div>
      <div className={css.settings}>
        <Choices legend="Length" name="minutes" value={settings.minutes} onChange={(minutes) => onSettings({ minutes })} options={DURATIONS.map((d) => ({ value: d, label: `${d} min` }))} />
        <Choices legend="Motion" name="motion" value={motionIn(settings)} onChange={(motion) => onSettings({ motion })} options={motionsFor(settings.world).map((m) => ({ value: m, label: MOTION_NAMES[m] }))} />
        <Choices legend="Sound" name="sound" value={settings.sound ? 'on' : 'off'} onChange={(v) => onSettings({ sound: v === 'on' })} options={[{ value: 'off', label: 'Off' }, { value: 'on', label: 'On' }]} />
        {settings.world === 'kaleidoscope' && <button type="button" className={css.plain} onClick={onShape}>Tunnel and music</button>}
        <label className={css.field}>
          <span>Intention, never saved</span>
          <input type="text" maxLength={120} autoComplete="off" value={intention} onChange={(e) => onIntention(e.target.value)} />
        </label>
        <div className={css.actions}>
          {vr === 'yes' && <button type="button" className={css.primary} onClick={() => onStart('vr')}>Enter VR</button>}
          <button type="button" className={vr === 'yes' ? css.plain : css.primary} onClick={() => onStart('preview')}>Start preview</button>
        </div>
      </div>
      <div role="status">{note && <p className={css.note}>{note}</p>}</div>
      <footer className={css.foot}>
        <span>What you type here never leaves this device.</span>
        <button type="button" className={css.link} onClick={onReset}>Reset settings</button>
      </footer>
    </main>
  )
}
