import { READY, isRunning, reduceSession, type PauseReason, type SessionMode, type SessionState } from './session'

export interface SessionStore {
  readonly getState: () => SessionState
  readonly subscribe: (listener: () => void) => () => void
  readonly start: (mode: SessionMode, durationMs: number) => void
  readonly tick: () => void
  readonly pause: (reason: PauseReason) => void
  readonly resume: () => void
  readonly end: () => void
  readonly clear: () => void
}

/** Holds one session. The clock is passed in, so tests and the app run the same code. */
export function createSessionStore(now: () => number): SessionStore {
  let state = READY
  const listeners = new Set<() => void>()
  let timer: ReturnType<typeof setInterval> | undefined

  const send = (event: Parameters<typeof reduceSession>[1]): void => {
    const next = reduceSession(state, event)
    if (next === state) return
    state = next
    if (state.phase === 'active') timer ??= setInterval(() => send({ type: 'ticked', at: now() }), 250)
    else { clearInterval(timer); timer = undefined }
    listeners.forEach((listener) => listener())
  }

  return {
    getState: () => state,
    subscribe: (listener) => { listeners.add(listener); return () => listeners.delete(listener) },
    start: (mode, durationMs) => { if (!isRunning(state)) send({ type: 'started', mode, durationMs, at: now() }) },
    tick: () => send({ type: 'ticked', at: now() }),
    pause: (reason) => send({ type: 'paused', reason, at: now() }),
    resume: () => send({ type: 'resumed', at: now() }),
    end: () => send({ type: 'ended', at: now() }),
    clear: () => send({ type: 'cleared' }),
  }
}
