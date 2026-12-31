/** How the last session drew, kept in memory only, so a headset test can be written down. */
export interface Run { readonly where: 'VR' | 'preview'; readonly detail: string; readonly seconds: number; readonly frames: number; readonly slowest: number; readonly range: number }
let last: Run | null = null
export const rememberRun = (run: Run): void => { last = run }
export const lastRun = (): Run | null => last
