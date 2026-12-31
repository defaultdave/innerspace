import { useEffect, useState } from 'react'
import { session } from '../app/session'
import { xr } from './store'

export type VrSupport = 'checking' | 'yes' | 'no'

/** Asks the browser, when the page runs, whether it can open immersive VR. */
export function useVrSupport(): VrSupport {
  const [support, setSupport] = useState<VrSupport>('checking')
  useEffect(() => {
    let current = true
    const ask = async (): Promise<boolean> => (await navigator.xr?.isSessionSupported('immersive-vr')) ?? false
    const check = (): void => {
      ask().then((ok) => { if (current) setSupport(ok ? 'yes' : 'no') }, () => { if (current) setSupport('no') })
    }
    check()
    navigator.xr?.addEventListener('devicechange', check)
    return () => { current = false; navigator.xr?.removeEventListener('devicechange', check) }
  }, [])
  return support
}

/** Opens VR and starts the timer only once the headset session exists. Returns false when it did not open. */
export async function enterVr(durationMs: number): Promise<boolean> {
  try {
    const opened = await xr.enterVR()
    if (!opened) return false
    session.start('vr', durationMs)
    return true
  } catch (error) {
    console.warn('VR did not open', error)
    return false
  }
}

export function leaveVr(): void {
  xr.getState().session?.end().catch((error: unknown) => console.warn('The headset session had already ended', error))
}

/** However the headset session ends, the app's session ends with it, and an interruption pauses it. */
export function useVrLifecycle(): void {
  useEffect(() => {
    let wasVisible = false
    const stopEnd = xr.onSessionEnd(() => { wasVisible = false; if (session.getState().mode === 'vr') session.end() })
    const stopWatch = xr.subscribe((now, before) => {
      if (now.visibilityState === before.visibilityState || !now.session) return
      if (now.visibilityState === 'visible') wasVisible = true
      // A new session can report itself hidden for a moment while it opens. That is not an interruption.
      else if (wasVisible) session.pause('interrupted')
    })
    return () => { stopEnd(); stopWatch() }
  }, [])
}
