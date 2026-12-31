import { useCallback, useEffect, useRef, useState } from 'react'
import { createAmbience } from '../audio/ambience'
import { createMixer } from '../audio/mixer'
import type { SessionMode } from '../lib/session/session'
import { defaults, forgetSettings, loadSettings, motionIn, saveSettings, type Settings } from '../lib/settings/settings'
import { WORLDS } from '../lib/worlds/worlds'
import { SceneHost } from '../scenes/SceneHost'
import { enterVr, leaveVr, useVrLifecycle, useVrSupport } from '../xr/useVr'
import css from './App.module.css'
import sheet from './kaleidoscope/Kaleidoscope.module.css'
import { KaleidoscopeScreen, Sheet } from './kaleidoscope/KaleidoscopeScreen'
import { Finished } from './Finished'
import { Lobby } from './Lobby'
import { Notice } from './Notice'
import { SessionScreen } from './SessionScreen'
import { WorldBoundary } from './WorldBoundary'
import { session, useSession } from './session'

const firstSettings = (): Settings => defaults(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
const ambience = createAmbience()
const mixer = createMixer()
const silence = (): void => { ambience.stop(); mixer.stop() }
/** Kaleidoscope's sound eases out over its last eight seconds. */
const EASE_OUT_MS = 8_000

export function App() {
  const [settings, setSettings] = useState(() => loadSettings(firstSettings()))
  const [intention, setIntention] = useState('')
  const [asking, setAsking] = useState<SessionMode | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [shaping, setShaping] = useState(false)
  const entering = useRef(false)
  const [soundBlocked, setSoundBlocked] = useState(false)
  const phase = useSession((s) => s.phase)
  const mode = useSession((s) => s.mode)
  const vr = useVrSupport()
  useVrLifecycle()

  const { sound, volume, world, kaleidoscope } = settings
  const inTunnel = world === 'kaleidoscope'
  const allowSound = useCallback((): void => { void (inTunnel ? mixer : ambience).unlock().then((ok) => setSoundBlocked(!ok)) }, [inTunnel])
  const change = useCallback((part: Partial<Settings>) => {
    setSettings((now) => ({ ...now, ...part }))
    if (part.sound) allowSound()
  }, [allowSound])
  useEffect(() => { saveSettings(settings) }, [settings])
  const reset = (): void => { forgetSettings(); setSettings(firstSettings()); setIntention('') }

  const begin = async (): Promise<void> => {
    const how = asking
    setAsking(null)
    setMessage(null)
    if (!how || entering.current) return
    const ms = settings.minutes * 60_000
    // VR has to be requested first: browsers only allow it straight from the click.
    const opening = how === 'vr' ? enterVr(ms) : null
    // In the tunnel, sound can be turned on later from inside VR, where a click is not always counted as one.
    if (sound || inTunnel) allowSound()
    if (opening === null) { session.start('preview', ms); return }
    entering.current = true
    const opened = await opening
    entering.current = false
    if (!opened) setMessage('VR didn’t open. Check that your headset is ready and try again, or start the preview.')
  }
  const end = useCallback(() => { if (session.getState().mode === 'vr') leaveVr(); session.end() }, [])
  useEffect(() => { if (phase === 'exited') { session.clear(); if (inTunnel) setIntention('') } }, [phase, inTunnel])

  // Sound follows the session: it plays only while a session is active, and never in a hidden page.
  const ending = useSession((s) => (s.phase === 'active' ? Math.min(EASE_OUT_MS, Math.max(0, s.durationMs - s.elapsedMs)) : EASE_OUT_MS))
  const { music, ambience: ambienceLevel } = kaleidoscope
  useEffect(() => {
    if (phase !== 'active' || !sound) silence()
    else if (world === 'kaleidoscope') { ambience.stop(); mixer.play({ music, ambience: ambienceLevel }, volume, ending / EASE_OUT_MS) }
    else { mixer.stop(); ambience.play(world, volume) }
  }, [phase, sound, volume, world, soundBlocked, music, ambienceLevel, ending])
  useEffect(() => {
    const hidden = (): void => {
      if (!document.hidden) return
      silence()
      if (session.getState().mode === 'preview') session.pause('interrupted')
    }
    const gone = (): void => silence()
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', gone)
    return () => { document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', gone); silence() }
  }, [])

  const running = phase === 'active' || phase === 'paused'
  const live = running || phase === 'finished' || shaping
  const failed = useCallback(() => { end(); setShaping(false); setMessage('That world couldn’t be drawn on this device. Please try another one.') }, [end])

  return (
    <>
      <div className={css.stage} data-hidden={!live}>
        <WorldBoundary world={world} onFail={failed}>
          <SceneHost settings={settings} onSettings={change} live={live} shaping={shaping} inPreview={(running && mode === 'preview') || shaping} label={WORLDS.find((w) => w.id === world)?.description ?? ''} />
        </WorldBoundary>
      </div>
      <p className={css.hidden} role="status">{phase === 'active' ? 'Session running' : phase === 'finished' ? 'Session complete' : ''}</p>
      {!live && <Lobby settings={settings} intention={intention} vr={vr} message={message} onSettings={change} onIntention={setIntention} onReset={reset} onShape={() => setShaping(true)} onStart={setAsking} />}
      {shaping && <main className={sheet.whole}><Sheet title="Tunnel and music" settings={settings} onSettings={change} onClose={() => setShaping(false)} /></main>}
      {running && inTunnel && mode === 'preview' && <KaleidoscopeScreen settings={settings} soundBlocked={soundBlocked} onSettings={change} onEnd={end} />}
      {running && !(inTunnel && mode === 'preview') && <SessionScreen settings={settings} soundBlocked={soundBlocked} onSettings={change} onEnd={end} />}
      {phase === 'finished' && <Finished intention={intention} onLeave={() => { if (mode === 'vr') leaveVr(); session.clear(); if (inTunnel) setIntention('') }} />}
      {asking && <Notice travels={motionIn(settings) === 'travel'} drifts={inTunnel && settings.motion !== 'still'} onAccept={() => void begin()} onClose={() => setAsking(null)} />}
    </>
  )
}
