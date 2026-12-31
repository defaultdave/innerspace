import { useCallback, useEffect, useState } from 'react'
import { createAmbience } from '../audio/ambience'
import type { SessionMode } from '../lib/session/session'
import { defaults, forgetSettings, loadSettings, motionIn, saveSettings, type Settings } from '../lib/settings/settings'
import { WORLDS } from '../lib/worlds/worlds'
import { SceneHost } from '../scenes/SceneHost'
import { enterVr, leaveVr, useVrLifecycle, useVrSupport } from '../xr/useVr'
import css from './App.module.css'
import { Finished } from './Finished'
import { Lobby } from './Lobby'
import { Notice } from './Notice'
import { SessionScreen } from './SessionScreen'
import { WorldBoundary } from './WorldBoundary'
import { session, useSession } from './session'

const firstSettings = (): Settings => defaults(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
const ambience = createAmbience()

export function App() {
  const [settings, setSettings] = useState(() => loadSettings(firstSettings()))
  const [intention, setIntention] = useState('')
  const [asking, setAsking] = useState<SessionMode | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [soundBlocked, setSoundBlocked] = useState(false)
  const phase = useSession((s) => s.phase)
  const mode = useSession((s) => s.mode)
  const vr = useVrSupport()
  useVrLifecycle()

  const allowSound = useCallback((): void => { void ambience.unlock().then((ok) => setSoundBlocked(!ok)) }, [])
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
    if (!how) return
    const ms = settings.minutes * 60_000
    // VR has to be requested first: browsers only allow it straight from the click.
    const opening = how === 'vr' ? enterVr(ms) : null
    if (settings.sound) allowSound()
    if (opening === null) session.start('preview', ms)
    else if (!(await opening)) setMessage('VR didn’t open. Check that your headset is ready and try again, or start the preview.')
  }
  const end = useCallback(() => { if (session.getState().mode === 'vr') leaveVr(); session.end() }, [])
  useEffect(() => { if (phase === 'exited') session.clear() }, [phase])

  // Sound follows the session: it plays only while a session is active, and never in a hidden page.
  const { sound, volume, world } = settings
  useEffect(() => { if (phase === 'active' && sound) ambience.play(world, volume); else ambience.stop() }, [phase, sound, volume, world, soundBlocked])
  useEffect(() => {
    const hidden = (): void => {
      if (!document.hidden) return
      ambience.stop()
      if (session.getState().mode === 'preview') session.pause('interrupted')
    }
    const gone = (): void => ambience.stop()
    document.addEventListener('visibilitychange', hidden)
    window.addEventListener('pagehide', gone)
    return () => { document.removeEventListener('visibilitychange', hidden); window.removeEventListener('pagehide', gone); ambience.stop() }
  }, [])

  const running = phase === 'active' || phase === 'paused'
  const live = running || phase === 'finished'
  const failed = useCallback(() => { end(); setMessage('That world couldn’t be drawn on this device. Please try another one.') }, [end])

  return (
    <>
      <div className={css.stage} data-hidden={!live}>
        <WorldBoundary world={world} onFail={failed}>
          <SceneHost settings={settings} onSettings={change} live={live} inPreview={running && mode === 'preview'} label={WORLDS.find((w) => w.id === world)?.description ?? ''} />
        </WorldBoundary>
      </div>
      <p className={css.hidden} role="status">{phase === 'active' ? 'Session running' : phase === 'finished' ? 'Session complete' : ''}</p>
      {!live && <Lobby settings={settings} intention={intention} vr={vr} message={message} onSettings={change} onIntention={setIntention} onReset={reset} onStart={setAsking} />}
      {running && <SessionScreen settings={settings} soundBlocked={soundBlocked} onSettings={change} onEnd={end} />}
      {phase === 'finished' && <Finished intention={intention} onLeave={() => { if (mode === 'vr') leaveVr(); session.clear() }} />}
      {asking && <Notice travels={motionIn(settings) === 'travel'} onAccept={() => void begin()} onClose={() => setAsking(null)} />}
    </>
  )
}
