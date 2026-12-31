import { Euler, Quaternion, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { PANEL_AHEAD, arrivalPose, meetPanel, panelPose, readingPose, type Pose } from './pose'

const head = (pitch: number, yaw = 0, roll = 0): Pose => ({ position: new Vector3(0.2, 1.1, -0.3), quaternion: new Quaternion().setFromEuler(new Euler(pitch, yaw, roll, 'YXZ')) })
const forward = (p: Pose): Vector3 => new Vector3(0, 0, -1).applyQuaternion(p.quaternion)
const SIZE = { width: 1380, height: 850 }

it.each([
  ['upright', head(0)], ['reclined', head(0.9, 0.4)], ['straight up', head(Math.PI / 2)], ['lying on one side', head(0.1, 2, Math.PI / 2)],
])('puts the panel in front of the eyes and facing them: %s', (_name, pose) => {
  const panel = panelPose(pose), toPanel = panel.position.clone().sub(pose.position)
  expect(toPanel.dot(forward(pose))).toBeCloseTo(PANEL_AHEAD)
  // The panel's front points straight back at the eyes, so a look at its middle lands on its middle.
  expect(meetPanel(pose.position, toPanel.clone().normalize(), panel, SIZE)).toMatchObject({ x: expect.closeTo(690, 1), y: expect.closeTo(425, 1) })
  expect(meetPanel(pose.position, toPanel.clone().negate().normalize(), panel, SIZE)).toBeNull()
})

it('levels a restored panel for a small tilt of the head, but follows someone lying down', () => {
  const tilted = readingPose(head(0.2, 0.3, 0.25), new Quaternion())
  expect(new Vector3(1, 0, 0).applyQuaternion(tilted.quaternion).y).toBeCloseTo(0)
  const up = head(Math.PI / 2)
  expect(readingPose(up, new Quaternion())).toBe(up)
  const side = head(0, 0, 1.4)
  expect(readingPose(side, new Quaternion()).quaternion.angleTo(side.quaternion)).toBeCloseTo(0)
})

it('arrives level, unless the person is looking straight up', () => {
  expect(forward(arrivalPose(head(0.5, 1))).y).toBeCloseTo(0)
  const up = head(Math.PI / 2)
  expect(arrivalPose(up)).toBe(up)
})
