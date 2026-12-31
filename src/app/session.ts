import { useSyncExternalStore } from 'react'
import type { SessionState } from '../lib/session/session'
import { createSessionStore } from '../lib/session/store'

/** One session for the whole app, on the browser's steady clock. */
export const session = createSessionStore(() => performance.now())

/** Re-renders only when the picked value changes, so nothing re-renders every frame. */
export function useSession<T extends string | number | null>(pick: (s: SessionState) => T): T {
  return useSyncExternalStore(session.subscribe, () => pick(session.getState()))
}
