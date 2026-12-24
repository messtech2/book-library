import { describe, it, expect } from 'vitest';
import { coverGradient } from './coverGradient';




describe('coverGradient', () => {
  it('returns the same gradient for the same title', () => {
    expect(coverGradient('Dune')).toBe(coverGradient('Dune'))
  })
  it('returns different gradients for different titles', () => {
    expect(coverGradient('Dune')).not.toBe(coverGradient('The Hobbit'))
  })
  it('returns a CSS linear-gradient', () => {
    expect(coverGradient('Dune')).toMatch(/^linear-gradient\(/)
  })
  it('does not crash on an empty title', () => {
    expect(coverGradient('')).toMatch(/^linear-gradient\(/)
})
})