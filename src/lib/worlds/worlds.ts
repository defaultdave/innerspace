export interface WorldMeta {
  readonly id: 'cosmos' | 'abstract' | 'happy-path'
  readonly name: string
  readonly intention: string
  readonly description: string
  readonly preview: string
}
export type WorldId = WorldMeta['id']

export const WORLDS: readonly WorldMeta[] = [
  { id: 'cosmos', name: 'The Cosmos', intention: 'Awe and perspective', preview: '/previews/cosmos.jpg',
    description: 'A pale planet resting over a still, dark plain, with distant clouds and steady stars.' },
  { id: 'abstract', name: 'The Abstract', intention: 'Quiet looking', preview: '/previews/abstract.jpg',
    description: 'Large, softly lit rounded forms standing in a dim gallery.' },
  { id: 'happy-path', name: 'Choose the Happy Path', intention: 'Hope and renewal', preview: '/previews/happy-path.jpg',
    description: 'A pale path winding through soft green hills toward a warm horizon.' },
]
