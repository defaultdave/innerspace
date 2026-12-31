import type { RefObject } from 'react'

/** What a world needs to know about time. Everything here stands still while the session is paused. */
export interface SceneClock {
  /** Seconds of world motion so far. */
  seconds: number
  /** Metres travelled so far at one metre a second. Worlds scale it to their own speed. */
  travel: number
  /** True in the Still setting, when nothing may change between frames. */
  still: boolean
}

export interface WorldProps { readonly clock: RefObject<SceneClock> }
