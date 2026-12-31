import type { Motion } from '../settings/settings'

/** The rules of a session as plain functions: when time counts, what pausing means, what finishing means. */
export type SessionPhase = 'ready' | 'active' | 'paused' | 'finished' | 'exited'
export type SessionMode = 'vr' | 'preview'
export type PauseReason = 'user' | 'interrupted'

export interface SessionState {
  readonly phase: SessionPhase
  readonly mode: SessionMode | null
  readonly durationMs: number
  readonly elapsedMs: number
  readonly pauseReason: PauseReason | null
  /** Clock reading up to which active time has been counted. */
  readonly countedTo: number
}

export type SessionEvent =
  | { readonly type: 'started'; readonly mode: SessionMode; readonly durationMs: number; readonly at: number }
  | { readonly type: 'ticked'; readonly at: number }
  | { readonly type: 'paused'; readonly reason: PauseReason; readonly at: number }
  | { readonly type: 'resumed'; readonly at: number }
  | { readonly type: 'ended'; readonly at: number }
  | { readonly type: 'cleared' }

export const READY: SessionState = {
  phase: 'ready', mode: null, durationMs: 0, elapsedMs: 0, pauseReason: null, countedTo: 0,
}

export const isRunning = (s: SessionState): boolean => s.phase === 'active' || s.phase === 'paused'

function countTime(s: SessionState, at: number): SessionState {
  if (s.phase !== 'active') return s
  const elapsedMs = Math.min(s.durationMs, s.elapsedMs + Math.max(0, at - s.countedTo))
  const phase = elapsedMs >= s.durationMs ? 'finished' : 'active'
  return { ...s, elapsedMs, phase, countedTo: Math.max(at, s.countedTo) }
}

export function reduceSession(s: SessionState, e: SessionEvent): SessionState {
  switch (e.type) {
    case 'started':
      if (isRunning(s)) return s
      return { phase: 'active', mode: e.mode, durationMs: e.durationMs, elapsedMs: 0, pauseReason: null, countedTo: e.at }
    case 'ticked':
      return countTime(s, e.at)
    case 'paused': {
      const now = countTime(s, e.at)
      return now.phase === 'active' ? { ...now, phase: 'paused', pauseReason: e.reason } : now
    }
    case 'resumed':
      return s.phase === 'paused' ? { ...s, phase: 'active', pauseReason: null, countedTo: e.at } : s
    case 'ended': {
      const now = countTime(s, e.at)
      return isRunning(now) ? { ...now, phase: 'exited', pauseReason: null } : now
    }
    case 'cleared':
      return isRunning(s) ? s : READY
  }
}

const ARRIVE_MS = 6_000
const SETTLE_MS = 12_000
const smooth = (x: number): number => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

/** How present the world is, 0 to 1: it opens gently, holds, then dims a little as the session settles. */
export function presenceOf(s: SessionState): number {
  if (s.phase === 'finished') return 0.45
  if (!isRunning(s)) return 0.3
  const arrive = 0.3 + 0.7 * smooth(s.elapsedMs / ARRIVE_MS)
  const settle = 0.45 + 0.55 * smooth((s.durationMs - s.elapsedMs) / SETTLE_MS)
  return Math.min(arrive, settle)
}

/** How fast to travel, 0 to 1: gathering speed at the start and coming to rest before the end. */
export function paceOf(s: SessionState): number {
  if (s.phase !== 'active') return 0
  return Math.min(smooth(s.elapsedMs / ARRIVE_MS), smooth((s.durationMs - s.elapsedMs) / SETTLE_MS))
}

/**
 * The next travel speed, 0 to 1. Changes ease over a second or two, because a sudden start is what makes people queasy.
 * Pause and Still are the exception: someone asking for motion to stop gets it at once.
 */
export function nextSpeed(speed: number, s: SessionState, motion: Motion, dt: number): number {
  if (s.phase !== 'active' || motion === 'still') return 0
  const goal = motion === 'travel' ? paceOf(s) : 0, next = speed + (goal - speed) * Math.min(1, dt * 1.4)
  return next < 0.002 ? 0 : next
}

export function remainingLabel(s: SessionState): string {
  const seconds = Math.ceil((s.durationMs - s.elapsedMs) / 1000)
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}
