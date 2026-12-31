import { ROTATION_FACTOR, SHELLS, type Kaleidoscope, type Shell } from './kaleidoscope'

/** Where one shell is. Angles and distances build up over time, so changing a speed never moves anything by itself. */
export interface ShellMotion {
  /** Metres into the current row spacing. */
  offset: number
  /** How many whole rows have gone by. Together with `offset` this lets rows recycle without a jump. */
  row: number
  /** Radians. Positive is counterclockwise when looking forward. */
  angle: number
  /** Current turning rate in degrees a second, on its way to the chosen one. */
  rate: number
}
export interface TunnelMotion {
  /** Seconds of movement inside the forms. */
  time: number
  /** 0 to 1: whether anything moves at all. Falls quickly on Pause and Still, and rises gently. */
  flow: number
  /** 0 to 1: how much of cruising speed has been reached. */
  cruise: number
  /** Travel multiplier in effect, on its way to the chosen one. */
  travel: number
  readonly shells: readonly [ShellMotion, ShellMotion, ShellMotion]
}
export interface MotionInput {
  readonly moving: boolean
  /** 1 during the session, easing to 0 as it ends. */
  readonly settle: number
  readonly kaleidoscope: Pick<Kaleidoscope, 'layers' | 'rotation' | 'travel'>
}

export const CRUISE_SECONDS = 3
const FLOW_UP = 1.2, FLOW_DOWN = 0.3, FOLLOW = 0.45
const TAU = Math.PI * 2
const smooth = (x: number): number => x * x * (3 - 2 * x)
const toward = (now: number, target: number, by: number): number => (now < target ? Math.min(target, now + by) : Math.max(target, now - by))

const rateOf = (k: MotionInput['kaleidoscope'], i: 0 | 1 | 2): number =>
  k.layers[i].speed * ROTATION_FACTOR[k.rotation] * (k.layers[i].turn === 'clockwise' ? -1 : 1)

export function newMotion(k: MotionInput['kaleidoscope']): TunnelMotion {
  const shell = (i: 0 | 1 | 2): ShellMotion => ({ offset: 0, row: 0, angle: 0, rate: rateOf(k, i) })
  return { time: 0, flow: 0, cruise: 0, travel: k.travel, shells: [shell(0), shell(1), shell(2)] }
}

/** Moves everything on by `dt` seconds, in place, because it runs every frame. */
export function advance(m: TunnelMotion, dt: number, { moving, settle, kaleidoscope }: MotionInput): void {
  m.flow = toward(m.flow, moving ? 1 : 0, dt / (moving ? FLOW_UP : FLOW_DOWN))
  m.cruise = toward(m.cruise, moving ? 1 : 0, dt / (moving ? CRUISE_SECONDS : FLOW_DOWN))
  const follow = 1 - Math.exp(-dt / FOLLOW)
  m.travel += (kaleidoscope.travel - m.travel) * follow
  const flow = smooth(m.flow), metres = smooth(m.cruise) * settle * m.travel * dt
  m.time += flow * settle * dt
  const shell = (s: ShellMotion, form: Shell, i: 0 | 1 | 2): void => {
    const wanted = rateOf(kaleidoscope, i)
    s.rate += (wanted - s.rate) * follow
    // Too small to see. Without this, a layer told to hold still would creep for a long time.
    if (Math.abs(wanted - s.rate) < 0.02) s.rate = wanted
    s.angle = (s.angle + (s.rate * flow * settle * dt * TAU) / 360) % TAU
    s.offset += form.travel * metres
    while (s.offset >= form.spacing) { s.offset -= form.spacing; s.row += 1 }
  }
  shell(m.shells[0], SHELLS[0], 0)
  shell(m.shells[1], SHELLS[1], 1)
  shell(m.shells[2], SHELLS[2], 2)
}
