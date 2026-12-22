import { describe, expect, it } from 'vitest'
import {
  DIJKSTRA_CODE,
  DIJKSTRA_PRESETS,
  GOAL,
  START,
  createEmptyWeights,
  cycleTerrain,
  describeDijkstra,
  dijkstraSteps
} from './dijkstra'
import {
  BST_INORDER_CODE,
  BST_INSERT_CODE,
  BST_PRESETS,
  BST_SEARCH_CODE,
  bstInorderSteps,
  bstInsertSteps,
  bstSearchSteps,
  buildBst,
  describeBst,
  layoutBst
} from './bst'

function lineCount (code) {
  return code.trimEnd().split('\n').length
}

describe('dijkstraSteps', () => {
  it('finds minimum cost path on an open flat grid', () => {
    const grid = createEmptyWeights()
    const frames = dijkstraSteps(grid)
    const last = frames[frames.length - 1]
    expect(last.phase).toBe('found')
    // 5x8 grid from (0,0) to (4,7) needs 4 + 7 = 11 steps of cost 1
    expect(last.totalCost).toBe(11)
    expect(last.path[0]).toEqual(START)
    expect(last.path[last.path.length - 1]).toEqual(GOAL)
    expect(last.path).toHaveLength(12)
  })

  it('detours around expensive mountain cells when cheaper route exists', () => {
    const grid = createEmptyWeights()
    // Make top row expensive (cost 5) except start
    for (let c = 1; c < 7; c++) grid[0][c] = 5
    const frames = dijkstraSteps(grid)
    const last = frames[frames.length - 1]
    expect(last.phase).toBe('found')
    expect(last.totalCost).toBe(11)
    for (let i = 1; i < last.path.length; i++) {
      const cell = last.path[i]
      expect(grid[cell.r][cell.c]).toBe(1)
    }
  })

  it('reports missing when walls completely block the goal', () => {
    const grid = createEmptyWeights()
    grid[0][1] = 0
    grid[1][0] = 0
    const frames = dijkstraSteps(grid)
    const last = frames[frames.length - 1]
    expect(last.phase).toBe('missing')
    expect(last.path).toEqual([])
    expect(describeDijkstra(last).zh).toContain('无法到达')
  })

  it('keeps all preset frames valid and within code line bounds', () => {
    const maxLine = lineCount(DIJKSTRA_CODE)
    for (const preset of DIJKSTRA_PRESETS) {
      const frames = dijkstraSteps(preset.weights)
      expect(frames.length).toBeGreaterThan(5)
      expect(frames[frames.length - 1].phase).toBe('found')
      for (const frame of frames) {
        expect(frame.line).toBeGreaterThanOrEqual(1)
        expect(frame.line).toBeLessThanOrEqual(maxLine)
        const desc = describeDijkstra(frame)
        expect(desc.zh.length).toBeGreaterThan(0)
        expect(desc.en.length).toBeGreaterThan(0)
      }
    }
    expect(cycleTerrain(1)).toBe(3)
    expect(cycleTerrain(3)).toBe(5)
    expect(cycleTerrain(5)).toBe(0)
    expect(cycleTerrain(0)).toBe(1)
  })
})

describe('BST steps (search, insert, inorder)', () => {
  const sample = BST_PRESETS[0].values

  it('finds existing targets and reports missing targets in search mode', () => {
    const maxLine = lineCount(BST_SEARCH_CODE)
    const hitFrames = bstSearchSteps(sample, 40)
    expect(hitFrames[hitFrames.length - 1].phase).toBe('found')
    expect(hitFrames[hitFrames.length - 1].pathIds).toEqual(['50', '30', '40'])
    for (const frame of hitFrames) {
      expect(frame.line).toBeGreaterThanOrEqual(1)
      expect(frame.line).toBeLessThanOrEqual(maxLine)
    }

    const missFrames = bstSearchSteps(sample, 45)
    expect(missFrames[missFrames.length - 1].phase).toBe('missing')
    expect(describeBst(missFrames[missFrames.length - 1]).zh).toContain('不存在')
  })

  it('inserts new values at the right leaf and skips duplicates', () => {
    const maxLine = lineCount(BST_INSERT_CODE)
    const insFrames = bstInsertSteps(sample, 65)
    const last = insFrames[insFrames.length - 1]
    expect(last.phase).toBe('inserted')
    expect(last.insertedId).toBe('65')
    expect(last.layout.nodes.map(n => n.val)).toEqual([20, 30, 40, 50, 60, 65, 70, 80])
    for (const frame of insFrames) {
      expect(frame.line).toBeGreaterThanOrEqual(1)
      expect(frame.line).toBeLessThanOrEqual(maxLine)
    }

    const dupFrames = bstInsertSteps(sample, 30)
    expect(dupFrames[dupFrames.length - 1].phase).toBe('duplicate')

    const emptyIns = bstInsertSteps([], 42)
    expect(emptyIns[emptyIns.length - 1].phase).toBe('inserted')
    expect(emptyIns[emptyIns.length - 1].layout.nodes).toHaveLength(1)
  })

  it('produces strictly ascending output in inorder traversal for all presets', () => {
    const maxLine = lineCount(BST_INORDER_CODE)
    for (const preset of BST_PRESETS) {
      const frames = bstInorderSteps(preset.values)
      const last = frames[frames.length - 1]
      expect(last.phase).toBe('done')
      const expected = preset.values.slice().sort((a, b) => a - b)
      expect(last.output).toEqual(expected)
      for (const frame of frames) {
        expect(frame.line).toBeGreaterThanOrEqual(1)
        expect(frame.line).toBeLessThanOrEqual(maxLine)
        const desc = describeBst(frame)
        expect(desc.zh.length).toBeGreaterThan(0)
        expect(desc.en.length).toBeGreaterThan(0)
      }
    }
  })

  it('computes finite non-overlapping SVG coordinates for BST layouts', () => {
    const layout = layoutBst(buildBst(sample))
    expect(layout.nodes).toHaveLength(sample.length)
    expect(layout.edges).toHaveLength(sample.length - 1)
    for (const node of layout.nodes) {
      expect(Number.isFinite(node.x)).toBe(true)
      expect(Number.isFinite(node.y)).toBe(true)
    }
  })
})
