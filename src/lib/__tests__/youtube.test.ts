import { describe, it, expect } from 'vitest'
import { getYouTubeId } from '../youtube'

describe('getYouTubeId', () => {
  it('extracts id from watch url', () => {
    expect(getYouTubeId('https://www.youtube.com/watch?v=abc123')).toBe('abc123')
  })
  it('extracts id from youtu.be', () => {
    expect(getYouTubeId('https://youtu.be/xyz789')).toBe('xyz789')
  })
  it('extracts id from embed', () => {
    expect(getYouTubeId('https://www.youtube.com/embed/ID42')).toBe('ID42')
  })
  it('extracts id from shorts', () => {
    expect(getYouTubeId('https://www.youtube.com/shorts/SHORTID')).toBe('SHORTID')
  })
  it('handles query params', () => {
    expect(getYouTubeId('https://www.youtube.com/watch?v=abc123&t=10s')).toBe('abc123')
  })
  it('handles mobile domain', () => {
    expect(getYouTubeId('https://m.youtube.com/watch?v=abc123')).toBe('abc123')
  })
})
