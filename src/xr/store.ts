import { createXRStore } from '@react-three/xr'

const pointer = {
  rayPointer: { rayModel: { color: '#ecd9cf', opacity: 0.5, maxLength: 1.2 }, cursorModel: { color: '#ecd9cf', opacity: 0.8 } },
  grabPointer: false,
} as const

const hand = { ...pointer, model: false, touchPointer: false } as const

export const xr = createXRStore({
  // The browser's own offer to enter VR would skip the comfort notice.
  offerSession: false,
  enterGrantedSession: false,
  // The app must never look VR-capable when it is not. Tests bring their own emulated headset.
  emulate: false,
  // 72 frames a second leaves the Quest 2 the most time for each frame.
  frameRate: (rates) => (Array.from(rates).includes(72) ? 72 : false),
  foveation: 0.6,
  // Controller models ship with the app, so nothing is fetched from another site.
  baseAssetPath: new URL('/xr-profiles/', window.location.origin).href,
  controller: pointer,
  hand,
  gaze: false,
  screenInput: false,
  transientPointer: false,
  handTracking: true,
  anchors: false,
  bodyTracking: false,
  depthSensing: false,
  domOverlay: false,
  hitTest: false,
  layers: false,
  meshDetection: false,
  planeDetection: false,
})

/** Kaleidoscope draws its own beams. Turning the usual ones off for it also keeps them away when its panel is hidden. */
export function showUsualPointers(on: boolean): void {
  xr.setController(on ? pointer : false)
  xr.setHand(on ? hand : false)
}
