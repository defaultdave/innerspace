export interface WorldMeta {
  readonly id: 'cosmos' | 'abstract' | 'happy-path' | 'kaleidoscope'
  readonly name: string
  readonly intention: string
  readonly description: string
  readonly preview: string
  /** Whether the person can travel through it. */
  readonly travels: boolean
}
export type WorldId = WorldMeta['id']

export const WORLDS: readonly WorldMeta[] = [
  { id: 'cosmos', name: 'The Cosmos', intention: 'Awe and perspective', preview: '/previews/cosmos.webp', travels: true,
    description: 'A glowing trail across a quiet plain under a pale planet, with small friendly aliens beside it.' },
  { id: 'abstract', name: 'The Abstract', intention: 'Quiet looking', preview: '/previews/abstract.jpg', travels: false,
    description: 'Large, softly lit rounded forms standing in a dim gallery.' },
  { id: 'happy-path', name: 'Choose the Happy Path', intention: 'Hope and renewal', preview: '/previews/happy-path.webp', travels: true,
    description: 'A pale path winding through soft green hills toward a warm horizon, with rabbits, deer and sheep beside it.' },
  { id: 'kaleidoscope', name: 'The Kaleidoscope', intention: 'Drift and wonder', preview: '/previews/kaleidoscope.jpg', travels: false,
    description: 'An endless tunnel of translucent petals, diamonds and ribbons that drifts slowly past on every side.' },
]
