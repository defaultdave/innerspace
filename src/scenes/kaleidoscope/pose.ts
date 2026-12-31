import { Matrix4, Quaternion, Vector3 } from 'three'

export interface Pose { readonly position: Vector3; readonly quaternion: Quaternion }
export const PANEL_AHEAD = 1.55
const PANEL_BELOW = 0.16
const forwardOf = (q: Quaternion): Vector3 => new Vector3(0, 0, -1).applyQuaternion(q)
const upOf = (q: Quaternion): Vector3 => new Vector3(0, 1, 0).applyQuaternion(q)

/** Facing `forward` with `up` as close to upward as it can be. */
function facing(forward: Vector3, up: Vector3): Quaternion {
  return new Quaternion().setFromRotationMatrix(new Matrix4().lookAt(new Vector3(), forward, up))
}

/** The panel sits ahead of the pose, a little below eye level, turned to face the eyes. */
export function panelPose({ position, quaternion }: Pose): Pose {
  const up = upOf(quaternion)
  const at = position.clone().addScaledVector(forwardOf(quaternion), PANEL_AHEAD).addScaledVector(up, -PANEL_BELOW)
  return { position: at, quaternion: facing(at.clone().sub(position), up) }
}

/**
 * Where a restored panel is read from: exactly where the head points, but level with the tunnel when the head is only
 * slightly tilted. Lying on one side, or looking along the tunnel's own up, it follows the head completely.
 */
export function readingPose(head: Pose, tunnel: Quaternion): Pose {
  const forward = forwardOf(head.quaternion), up = upOf(tunnel)
  if (Math.abs(forward.dot(up)) > 0.9) return head
  const level = facing(forward, up)
  return { position: head.position, quaternion: level.angleTo(head.quaternion) < 0.6 ? level : head.quaternion }
}

/** On arrival the tunnel is level and runs the way the person faces. Straight up or down, it follows the head. */
export function arrivalPose(head: Pose): Pose {
  const forward = forwardOf(head.quaternion)
  if (Math.hypot(forward.x, forward.z) < 0.3) return head
  return { position: head.position, quaternion: facing(forward.setY(0).normalize(), new Vector3(0, 1, 0)) }
}

/** Where a ray meets the panel, in millimetres from its top left. Null behind the hand or edge-on. */
export function meetPanel(from: Vector3, direction: Vector3, panel: Pose, size: { readonly width: number; readonly height: number }): { x: number; y: number; distance: number } | null {
  const turn = panel.quaternion.clone().invert()
  const o = from.clone().sub(panel.position).applyQuaternion(turn), d = direction.clone().applyQuaternion(turn)
  if (d.z > -1e-4 || o.z <= 0) return null
  const distance = -o.z / d.z
  const x = (o.x + d.x * distance) * 1000 + size.width / 2, y = size.height / 2 - (o.y + d.y * distance) * 1000
  return x >= 0 && x <= size.width && y >= 0 && y <= size.height ? { x, y, distance } : null
}
