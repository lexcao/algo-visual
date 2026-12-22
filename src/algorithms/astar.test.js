import { describe, expect, it } from 'vitest'
import {
  DIJKSTRA_PRESETS,
  GOAL,
  START,
  createEmptyWeights,
  dijkstraSteps
} from './dijkstra'
import {
  ASTAR_CODE,
  astarSteps,
  compareSearches,
  describeAstar,
  heuristic
} from './astar'

function lineCount (code) {
  return code.trimEnd().split('\n').length
}

function seeded (seed) {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

function randomGrid (rand) {
  const g = createEmptyWeights()
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 8; c++) {
      if ((r === 0 && c === 0) || (r === 4 && c === 7)) continue
      const roll = rand()
      g[r][c] = roll < 0.16 ? 0 : roll < 0.34 ? 5 : roll < 0.56 ? 3 : 1
    }
  }
  return g
}

function pathCost (weights, path) {
  let cost = 0
  for (let i = 1; i < path.length; i++) cost += weights[path[i].r][path[i].c]
  return cost
}

describe('astarSteps', () => {
  it('finds the optimal path on an open flat grid', () => {
    const frames = astarSteps(createEmptyWeights())
    const last = frames[frames.length - 1]
    expect(last.phase).toBe('found')
    expect(last.totalCost).toBe(11)
    expect(last.path[0]).toEqual(START)
    expect(last.path[last.path.length - 1]).toEqual(GOAL)
    expect(last.path).toHaveLength(12)
  })

  it('matches Dijkstra path cost on every preset and many random terrains', () => {
    const terrains = DIJKSTRA_PRESETS.map(p => p.weights)
    const rand = seeded(20261222)
    for (let i = 0; i < 60; i++) terrains.push(randomGrid(rand))
    for (const terrain of terrains) {
      const cmp = compareSearches(terrain)
      expect(cmp.astarFound).toBe(cmp.dijkstraFound)
      if (cmp.astarFound) {
        expect(cmp.astarCost).toBe(cmp.dijkstraCost)
        const last = astarSteps(terrain).at(-1)
        expect(pathCost(terrain, last.path)).toBe(last.totalCost)
        for (let i = 1; i < last.path.length; i++) {
          const a = last.path[i - 1]
          const b = last.path[i]
          expect(Math.abs(a.r - b.r) + Math.abs(a.c - b.c)).toBe(1)
          expect(terrain[b.r][b.c]).not.toBe(0)
        }
      }
    }
  })

  it('settles no more cells than Dijkstra on the presets and flat grid', () => {
    const terrains = [createEmptyWeights(), ...DIJKSTRA_PRESETS.map(p => p.weights)]
    let strictlyFewer = 0
    for (const terrain of terrains) {
      const cmp = compareSearches(terrain)
      expect(cmp.astarSettled).toBeLessThanOrEqual(cmp.dijkstraSettled)
      if (cmp.astarSettled < cmp.dijkstraSettled) strictlyFewer++
    }
    expect(strictlyFewer).toBeGreaterThan(0)
  })

  it('reports missing when walls block the goal', () => {
    const terrain = createEmptyWeights()
    terrain[0][1] = 0
    terrain[1][0] = 0
    const frames = astarSteps(terrain)
    const last = frames[frames.length - 1]
    expect(last.phase).toBe('missing')
    expect(last.path).toEqual([])
    expect(last.settled).toHaveLength(1)
    expect(describeAstar(last).zh).toContain('无法到达')
    expect(compareSearches(terrain).astarFound).toBe(false)
  })

  it('keeps line numbers, coordinates and f = g + h consistent', () => {
    const maxLine = lineCount(ASTAR_CODE)
    for (const preset of DIJKSTRA_PRESETS) {
      for (const frame of astarSteps(preset.weights)) {
        expect(frame.line).toBeGreaterThanOrEqual(1)
        expect(frame.line).toBeLessThanOrEqual(maxLine)
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 8; c++) {
            expect(frame.h[r][c]).toBe(heuristic(r, c))
            if (Number.isFinite(frame.g[r][c])) {
              expect(frame.f[r][c]).toBe(frame.g[r][c] + frame.h[r][c])
            }
          }
        }
        for (const cell of frame.settled.concat(frame.open, frame.path)) {
          expect(cell.r).toBeGreaterThanOrEqual(0)
          expect(cell.r).toBeLessThan(5)
          expect(cell.c).toBeGreaterThanOrEqual(0)
          expect(cell.c).toBeLessThan(8)
        }
        for (let i = 1; i < frame.open.length; i++) {
          expect(frame.open[i].f).toBeGreaterThanOrEqual(frame.open[i - 1].f)
        }
        const desc = describeAstar(frame)
        expect(desc.zh.length).toBeGreaterThan(0)
        expect(desc.en.length).toBeGreaterThan(0)
      }
    }
    expect(heuristic(GOAL.r, GOAL.c)).toBe(0)
    expect(heuristic(START.r, START.c)).toBe(11)
    expect(dijkstraSteps(createEmptyWeights()).at(-1).totalCost).toBe(11)
  })
})
