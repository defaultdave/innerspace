import { describe, expect, it } from 'vitest'
import { READY, nextSpeed, paceOf, presenceOf, reduceSession, remainingLabel, type SessionEvent, type SessionState } from './session'

const start: SessionEvent = { type: 'started', mode: 'preview', durationMs: 10_000, at: 100 }
const run = (...events: SessionEvent[]): SessionState => events.reduce(reduceSession, READY)

describe('session', () => {
  it.each<[string, SessionEvent[], SessionState['phase'], number]>([
    ['counts active time', [start, { type: 'ticked', at: 3_100 }], 'active', 3_000],
    ['ignores a second start', [start, { type: 'ticked', at: 3_100 }, { ...start, at: 3_200 }], 'active', 3_000],
    ['adds nothing while paused', [start, { type: 'paused', reason: 'user', at: 2_100 }, { type: 'ticked', at: 90_000 }], 'paused', 2_000],
    ['carries on after a pause', [start, { type: 'paused', reason: 'user', at: 2_100 }, { type: 'resumed', at: 90_000 }, { type: 'ticked', at: 91_000 }], 'active', 3_000],
    ['stays paused after an interruption', [start, { type: 'paused', reason: 'interrupted', at: 1_100 }, { type: 'ticked', at: 5_000 }], 'paused', 1_000],
    ['finishes at the full duration', [start, { type: 'ticked', at: 60_000 }], 'finished', 10_000],
    ['stays finished', [start, { type: 'ticked', at: 60_000 }, { type: 'ended', at: 61_000 }, { type: 'resumed', at: 62_000 }], 'finished', 10_000],
    ['never calls an early end finished', [start, { type: 'ended', at: 4_100 }], 'exited', 4_000],
    ['can end while paused', [start, { type: 'paused', reason: 'user', at: 1_100 }, { type: 'ended', at: 9_000 }], 'exited', 1_000],
    ['ignores a clock that goes backwards', [start, { type: 'ticked', at: 2_100 }, { type: 'ticked', at: 1_000 }], 'active', 2_000],
  ])('%s', (_name, events, phase, elapsedMs) => {
    expect(run(...events)).toMatchObject({ phase, elapsedMs })
  })

  it('changes brightness in small steps from start to finish', () => {
    let s = reduceSession(READY, { ...start, durationMs: 180_000, at: 0 })
    let last = presenceOf(s)
    for (let at = 100; at <= 180_000; at += 100) {
      s = reduceSession(s, { type: 'ticked', at })
      expect(Math.abs(presenceOf(s) - last)).toBeLessThan(0.03)
      last = presenceOf(s)
    }
    expect(s.phase).toBe('finished')
  })

  it('travels only while active, and is at rest at both ends', () => {
    const at = (ms: number): SessionState => run({ ...start, durationMs: 180_000, at: 0 }, { type: 'ticked', at: ms })
    expect([0, 60_000, 180_000].map((ms) => paceOf(at(ms)))).toEqual([0, 1, 0])
    expect(paceOf(reduceSession(at(60_000), { type: 'paused', reason: 'user', at: 60_000 }))).toBe(0)
  })

  it('stops travel at once for Pause and Still, and eases every other change', () => {
    const active = run({ ...start, durationMs: 180_000, at: 0 }, { type: 'ticked', at: 60_000 })
    const paused = reduceSession(active, { type: 'paused', reason: 'user', at: 60_000 })
    expect(nextSpeed(1, paused, 'travel', 0.014)).toBe(0)
    expect(nextSpeed(1, active, 'still', 0.014)).toBe(0)
    expect(nextSpeed(1, active, 'gentle', 0.014)).toBeCloseTo(0.98)
    expect(nextSpeed(0, active, 'travel', 0.014)).toBeCloseTo(0.02)
  })

  it('shows whole minutes and seconds', () => {
    expect(remainingLabel(run({ ...start, durationMs: 300_000 }))).toBe('5:00')
    expect(remainingLabel(run(start, { type: 'ticked', at: 1_200 }))).toBe('0:09')
  })
})
