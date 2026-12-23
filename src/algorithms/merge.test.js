import { describe, expect, it } from 'vitest'
import { MERGE_CODE, describeMerge, mergeInitial, mergeSteps } from './merge'

describe('merge sort frames', () => {
  it.each([[3, 1, 3, 2], [1, 2, 3, 4], [4, 3, 2, 1], [2, 1]])('sorts %j', (...values) => {
    const frames = mergeSteps(values)
    expect(frames[frames.length - 1].values).toEqual(values.slice().sort((a, b) => a - b))
    expect(frames.some(frame => frame.phase === 'split')).toBe(true)
    expect(frames.some(frame => frame.phase === 'compare')).toBe(true)
    expect(frames.some(frame => frame.phase === 'merged')).toBe(true)
    frames.forEach(frame => {
      expect(frame.line).toBeGreaterThan(0)
      expect(frame.line).toBeLessThanOrEqual(MERGE_CODE.trimEnd().split('\n').length)
      expect(describeMerge(frame).zh).toMatch(/[\u4e00-\u9fff]/)
      if (frame.phase === 'write') {
        const source = frame[frame.source]
        const cursor = frame.source === 'left' ? frame.i : frame.j
        expect(frame.value).toBe(source[cursor - 1])
        expect(frame.values[frame.target]).toBe(frame.value)
      }
    })
  })

  it.each([[3, 8, 5, 1], [-8, -3, 12, -8, 2], [1]])('keeps independent segment snapshots for %j', (...input) => {
    const frames = [mergeInitial(input), ...mergeSteps(input)]
    frames.forEach(frame => {
      frame.segments.forEach(segment => {
        const original = input.slice(segment.lo, segment.hi + 1)
        if (segment.sorted) {
          expect(segment.values).toEqual(original.slice().sort((a, b) => a - b))
        } else {
          expect(segment.values).toEqual(original)
        }
      })
    })
    if (input.length > 1) {
      const first = frames[0].segments[0].values
      expect(first).not.toBe(frames[1].segments[0].values)
    }
  })
})
