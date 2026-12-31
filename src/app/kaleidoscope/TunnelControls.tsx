import { useState, type FormEvent } from 'react'
import { Choices } from '../../components/Choices'
import {
  DESIGNS, DESIGN_NAMES, DETAILS, DETAIL_NAMES, LAYER_NAMES, MAX_SPEED, MUSIC, MUSIC_NAMES, ROTATIONS, ROTATION_NAMES, TRAVEL_SPEEDS,
  changeLayer, resetLayer, type Design, type Kaleidoscope, type Layer, type LayerIndex,
} from '../../lib/kaleidoscope/kaleidoscope'
import { playlistAddress } from '../../lib/kaleidoscope/spotify'
import type { Settings } from '../../lib/settings/settings'
import { lastRun } from '../../scenes/kaleidoscope/lastRun'
import app from '../App.module.css'
import css from './Kaleidoscope.module.css'

const GLYPHS: Record<Design, string> = {
  rose: 'M20 36C8 28 6 16 13 8c3-3 5-1 7 1 2-2 4-4 7-1 7 8 5 20-7 28ZM20 36V14M20 26l-6-6M20 26l6-6',
  teal: 'M20 3 33 20 20 37 7 20ZM20 11l7 9-7 9-7-9ZM7 20h6M27 20h6M20 3v8M20 29v8',
  gold: 'M12 3c14 9 14 12 8 17s-6 8 8 17M28 3C14 12 14 15 20 20s6 8-8 17',
  jade: 'M20 36 5 13c9-9 21-9 30 0ZM20 36 12 8M20 36l8-28M20 36V6',
  violet: 'M20 3l4 10 11-2-7 9 7 9-11-2-4 10-4-10-11 2 7-9-7-9 11 2ZM20 14l5 6-5 6-5-6Z',
}

interface SliderProps { readonly label: string; readonly shown: string; readonly value: number; readonly max: number; readonly step: number; readonly onChange: (v: number) => void }
function Slider({ label, shown, value, max, step, onChange }: SliderProps) {
  return (
    <label className={css.slider}>
      <span>{label}</span><span aria-hidden="true">{shown}</span>
      <input type="range" min={0} max={max} step={step} value={value} aria-valuetext={shown} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

function Spotify({ onOpened }: { readonly onOpened: () => void }) {
  const [message, setMessage] = useState('')
  const open = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault()
    const form = e.currentTarget, pasted = new FormData(form).get('playlist')
    const address = playlistAddress(typeof pasted === 'string' ? pasted : '')
    if (!address) { setMessage('That is not a Spotify playlist link.'); return }
    window.open(address, '_blank', 'noopener,noreferrer')
    form.reset()
    onOpened()
    setMessage('Opened in a new tab, and sound here is muted. Start it there, then come back.')
  }
  return (
    <details className={css.more}>
      <summary>Listen with Spotify instead</summary>
      <form onSubmit={open} noValidate>
        <label className={app.field}><span>Playlist link</span><input name="playlist" type="text" inputMode="url" autoComplete="off" spellCheck={false} /></label>
        <button type="submit" className={app.plain}>Open playlist</button>
      </form>
      <p role="status">{message}</p>
      <p className={app.quiet}>The link is never saved. Spotify does the playing, and whether it carries on in the background depends on your device.</p>
    </details>
  )
}

function LastRun() {
  const r = lastRun()
  if (!r) return null
  return (
    <details className={css.more}>
      <summary>How the last session ran</summary>
      <p>{r.where}, {r.detail} detail, {Math.round(r.seconds)} seconds. {(r.frames / r.seconds).toFixed(1)} frames a second on average, slowest frame {Math.round(r.slowest * 1000)} ms, view distance {r.range} m.</p>
      <p className={css.agent}>{navigator.userAgent}</p>
    </details>
  )
}

export function TunnelControls({ settings, onSettings }: { readonly settings: Settings; readonly onSettings: (change: Partial<Settings>) => void }) {
  const [index, setIndex] = useState<LayerIndex>(0)
  const k = settings.kaleidoscope, layer = k.layers[index]
  const tune = (change: Partial<Kaleidoscope>): void => onSettings({ kaleidoscope: { ...k, ...change } })
  const edit = (change: Partial<Layer>): void => onSettings({ kaleidoscope: changeLayer(k, index, change) })
  return (
    <div className={css.controls}>
      <section>
        <Choices legend="Layer" name="layer" value={index} onChange={setIndex} options={LAYER_NAMES.map((label, i) => ({ value: i as LayerIndex, label }))} />
        <fieldset className={css.designs}>
          <legend>Design</legend>
          {DESIGNS.map((d) => (
            <label key={d} data-design={d}>
              <input type="radio" name="design" checked={d === layer.design} onChange={() => edit({ design: d })} />
              <svg viewBox="0 0 40 40" aria-hidden="true"><path d={GLYPHS[d]} /></svg>
              {DESIGN_NAMES[d]}
            </label>
          ))}
        </fieldset>
        <Choices legend="Direction, looking forward" name="turn" value={layer.turn} onChange={(turn) => edit({ turn })}
          options={[{ value: 'counterclockwise', label: 'Counterclockwise' }, { value: 'clockwise', label: 'Clockwise' }]} />
        <Slider label="Rotation speed" shown={`${layer.speed.toFixed(2)}° a second`} value={layer.speed} max={MAX_SPEED} step={0.01} onChange={(speed) => edit({ speed })} />
        <Slider label="Transparency" shown={layer.transparency === 100 ? 'Hidden' : `${layer.transparency}%`} value={layer.transparency} max={100} step={1} onChange={(transparency) => edit({ transparency })} />
        <button type="button" className={app.link} onClick={() => onSettings({ kaleidoscope: resetLayer(k, index) })}>Reset {LAYER_NAMES[index].toLowerCase()} layer</button>
      </section>
      <section>
        <Choices legend="Motion" name="tunnel-motion" value={settings.motion === 'still' ? 'still' : 'gentle'} onChange={(motion) => onSettings({ motion })} options={[{ value: 'gentle', label: 'Gentle' }, { value: 'still', label: 'Still' }]} />
        <Choices legend="Travel speed" name="travel" value={k.travel} onChange={(travel) => tune({ travel })} options={TRAVEL_SPEEDS.map((t) => ({ value: t, label: `${t}×` }))} />
        <Choices legend="All rotation" name="rotation" value={k.rotation} onChange={(rotation) => tune({ rotation })} options={ROTATIONS.map((r) => ({ value: r, label: ROTATION_NAMES[r] }))} />
      </section>
      <section>
        <Choices legend="Sound" name="tunnel-sound" value={settings.sound ? 'on' : 'off'} onChange={(v) => onSettings({ sound: v === 'on' })} options={[{ value: 'off', label: 'Muted' }, { value: 'on', label: 'On' }]} />
        <Slider label="Volume" shown={`${Math.round(settings.volume * 100)}%`} value={Math.round(settings.volume * 100)} max={100} step={1} onChange={(v) => onSettings({ volume: v / 100 })} />
        <label className={css.select}>
          <span>Music</span>
          <select value={k.music} onChange={(e) => tune({ music: MUSIC.find((m) => m === e.target.value) ?? 'match' })}>
            {MUSIC.map((m) => <option key={m} value={m}>{MUSIC_NAMES[m]}</option>)}
          </select>
        </label>
        <Slider label="Ambience" shown={`${Math.round(k.ambience * 100)}%`} value={Math.round(k.ambience * 100)} max={100} step={1} onChange={(v) => tune({ ambience: v / 100 })} />
        <Spotify onOpened={() => onSettings({ sound: false })} />
      </section>
      <section>
        <Choices legend="Drawing detail" name="detail" value={k.detail} onChange={(detail) => tune({ detail })} options={DETAILS.map((d) => ({ value: d, label: DETAIL_NAMES[d] }))} />
        <p className={app.quiet}>Automatic uses Light in a headset and on phones.</p>
        <LastRun />
      </section>
    </div>
  )
}
