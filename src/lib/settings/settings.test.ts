import { expect, it } from 'vitest'
import { defaults, motionIn, motionsFor, parseSettings } from './settings'

const base = defaults(false)

it.each([
  ['nothing saved', null, base],
  ['damaged text', '{oops', base],
  ['the wrong shape', '[1,2]', base],
  ['good settings', JSON.stringify({ ...base, minutes: 10, motion: 'still' }), { ...base, minutes: 10, motion: 'still' }],
  ['one bad field', JSON.stringify({ ...base, world: 'mars', minutes: 3, volume: 9 }), { ...base, minutes: 3 }],
])('reads %s', (_name, text, expected) => {
  expect(parseSettings(text, base)).toEqual(expected)
})

it('offers travel only where there is somewhere to go', () => {
  expect(motionsFor('cosmos')).toContain('travel')
  expect(motionsFor('abstract')).not.toContain('travel')
  expect(motionIn({ ...base, world: 'abstract', motion: 'travel' })).toBe('gentle')
})

it('starts still when the system asks for reduced motion', () => {
  expect(defaults(true).motion).toBe('still')
})
