import type { RefObject } from 'react'

/** Seconds of world motion so far. It stands still while paused and in the Still setting. */
export interface SceneClock { seconds: number }

export interface WorldProps { readonly clock: RefObject<SceneClock> }
