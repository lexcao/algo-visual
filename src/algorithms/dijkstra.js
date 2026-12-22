export const ROWS = 5
export const COLS = 8
export const START = { r: 0, c: 0 }
export const GOAL = { r: 4, c: 7 }

export const TERRAIN_CYCLE = [1, 3, 5, 0]

export const DIJKSTRA_CODE = `function dijkstra(grid, start, goal) {
  const dist = initInfinity(grid)
  dist[start] = 0
  const pq = [{ cell: start, d: 0 }]
  const settled = new Set()
  while (pq.length > 0) {
    const cur = popMin(pq)
    if (settled.has(cur.cell)) continue
    settled.add(cur.cell)
    if (same(cur.cell, goal)) return rebuildPath(goal)
    for (const next of neighbors(grid, cur.cell)) {
      const cand = cur.d + grid[next.r][next.c]
      if (cand < dist[next]) {
        dist[next] = cand
        prev[next] = cur.cell
        pq.push({ cell: next, d: cand })
      }
    }
  }
  return []
}
`

const DIRS = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1]
]

function keyOf (r, c) {
  return r + ',' + c
}

export function createEmptyWeights () {
  const grid = []
  for (let r = 0; r < ROWS; r++) {
    grid.push(new Array(COLS).fill(1))
  }
  return grid
}

export function cloneWeights (weights) {
  return weights.map(row => row.slice())
}

function buildPreset (overrides) {
  const grid = createEmptyWeights()
  for (let i = 0; i < overrides.length; i++) {
    const [r, c, w] = overrides[i]
    if ((r === START.r && c === START.c) || (r === GOAL.r && c === GOAL.c)) continue
    if (r >= 0 && r < ROWS && c >= 0 && c < COLS) grid[r][c] = w
  }
  return grid
}

export const DIJKSTRA_PRESETS = [
  {
    id: 'detour',
    labelZh: '绕山捷径',
    labelEn: 'Mountain detour',
    weights: buildPreset([
      [0, 2, 5], [1, 2, 5], [2, 2, 5], [3, 2, 0],
      [1, 4, 0], [2, 4, 5], [3, 4, 5], [4, 4, 3],
      [0, 5, 3], [1, 5, 3], [2, 6, 3], [3, 6, 5]
    ])
  },
  {
    id: 'twin',
    labelZh: '双路权衡',
    labelEn: 'Two routes',
    weights: buildPreset([
      [1, 1, 0], [1, 2, 0], [1, 3, 0], [2, 3, 0], [3, 3, 0],
      [0, 3, 5], [0, 4, 5], [0, 5, 3],
      [2, 1, 3], [3, 1, 3], [4, 2, 3], [4, 4, 1], [3, 5, 3], [2, 5, 0]
    ])
  },
  {
    id: 'maze',
    labelZh: '迷宫山地',
    labelEn: 'Walled ridge',
    weights: buildPreset([
      [0, 3, 0], [1, 3, 0], [2, 3, 0],
      [2, 1, 0], [3, 1, 0],
      [1, 5, 0], [2, 5, 0], [3, 5, 0], [4, 5, 3],
      [3, 3, 3], [4, 3, 5], [0, 5, 5], [0, 6, 3]
    ])
  }
]

export function randomWeights (seedFn = Math.random) {
  const grid = createEmptyWeights()
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if ((r === START.r && c === START.c) || (r === GOAL.r && c === GOAL.c)) continue
      const roll = seedFn()
      if (roll < 0.16) grid[r][c] = 0
      else if (roll < 0.34) grid[r][c] = 5
      else if (roll < 0.56) grid[r][c] = 3
      else grid[r][c] = 1
    }
  }
  return grid
}

export function cycleTerrain (current) {
  const idx = TERRAIN_CYCLE.indexOf(current)
  return TERRAIN_CYCLE[(idx + 1) % TERRAIN_CYCLE.length]
}

function cloneDist (dist) {
  return dist.map(row => row.slice())
}

function sortPq (pq) {
  return pq
    .slice()
    .sort((a, b) => a.dist - b.dist || a.r - b.r || a.c - b.c)
    .map(item => ({ r: item.r, c: item.c, dist: item.dist }))
}

function rebuildPath (parent, end) {
  const path = []
  let cur = end
  while (cur) {
    path.push({ r: cur.r, c: cur.c })
    cur = parent.get(keyOf(cur.r, cur.c)) || null
  }
  path.reverse()
  return path
}

export function dijkstraInitial (weights) {
  const dist = []
  for (let r = 0; r < ROWS; r++) {
    dist.push(new Array(COLS).fill(Infinity))
  }
  return {
    phase: 'idle',
    line: 1,
    current: null,
    neighbor: null,
    settled: [],
    pq: [],
    dist,
    path: [],
    totalCost: null,
    weights: cloneWeights(weights)
  }
}

export function dijkstraSteps (weights) {
  const grid = cloneWeights(weights)
  grid[START.r][START.c] = 1
  grid[GOAL.r][GOAL.c] = Math.max(1, grid[GOAL.r][GOAL.c] || 1)

  const dist = []
  for (let r = 0; r < ROWS; r++) {
    dist.push(new Array(COLS).fill(Infinity))
  }
  dist[START.r][START.c] = 0

  const settledSet = new Set()
  const settled = []
  const parent = new Map()
  const pq = [{ r: START.r, c: START.c, dist: 0 }]
  const frames = []

  function snap (patch) {
    frames.push({
      current: null,
      neighbor: null,
      settled: settled.map(cell => ({ r: cell.r, c: cell.c })),
      pq: sortPq(pq),
      dist: cloneDist(dist),
      path: [],
      totalCost: null,
      ...patch
    })
  }

  snap({
    phase: 'init',
    line: 4,
    current: { r: START.r, c: START.c, dist: 0 }
  })

  while (pq.length > 0) {
    pq.sort((a, b) => a.dist - b.dist || a.r - b.r || a.c - b.c)
    const cur = pq.shift()
    const curKey = keyOf(cur.r, cur.c)
    if (settledSet.has(curKey)) continue

    settledSet.add(curKey)
    settled.push({ r: cur.r, c: cur.c })

    if (cur.r === GOAL.r && cur.c === GOAL.c) {
      const path = rebuildPath(parent, cur)
      snap({
        phase: 'found',
        line: 10,
        current: { r: cur.r, c: cur.c, dist: cur.dist },
        path,
        totalCost: cur.dist
      })
      return frames
    }

    snap({
      phase: 'pop',
      line: 7,
      current: { r: cur.r, c: cur.c, dist: cur.dist }
    })

    for (let i = 0; i < DIRS.length; i++) {
      const nr = cur.r + DIRS[i][0]
      const nc = cur.c + DIRS[i][1]
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue
      const weight = grid[nr][nc]
      if (weight === 0) continue
      const nKey = keyOf(nr, nc)
      if (settledSet.has(nKey)) continue

      const oldDist = dist[nr][nc]
      const cand = cur.dist + weight
      if (cand < oldDist) {
        dist[nr][nc] = cand
        parent.set(nKey, { r: cur.r, c: cur.c })
        pq.push({ r: nr, c: nc, dist: cand })
        snap({
          phase: 'relax',
          line: 14,
          current: { r: cur.r, c: cur.c, dist: cur.dist },
          neighbor: { r: nr, c: nc, weight, oldDist, newDist: cand }
        })
      } else {
        snap({
          phase: 'skip',
          line: 13,
          current: { r: cur.r, c: cur.c, dist: cur.dist },
          neighbor: { r: nr, c: nc, weight, oldDist, newDist: cand }
        })
      }
    }
  }

  snap({
    phase: 'missing',
    line: 20
  })
  return frames
}

function pos (cell) {
  return '(' + (cell.r + 1) + ', ' + (cell.c + 1) + ')'
}

function fmtDist (value) {
  return Number.isFinite(value) ? String(value) : '∞'
}

export function describeDijkstra (frame) {
  if (!frame || frame.phase === 'idle') {
    return {
      zh: '点格子切换地形代价（平地 1 / 沙地 3 / 山地 5 / 墙），按播放或单步查看优先队列如何松弛最短路。',
      en: 'Click cells to cycle terrain cost (1, 3, 5, wall), then play or step to watch Dijkstra relax the shortest path.'
    }
  }
  if (frame.phase === 'init') {
    return {
      zh: '初始化：起点 (1, 1) 距离设为 0，加入优先队列，其余格子距离为 ∞。',
      en: 'Initialize: set start (1, 1) to distance 0 in the priority queue; all other cells start at ∞.'
    }
  }
  if (frame.phase === 'pop') {
    const cur = frame.current
    return {
      zh: `从优先队列取出距离最小的 ${pos(cur)}（d = ${cur.dist}），确定其最短路。`,
      en: `Pop minimum-distance cell ${pos(cur)} (d = ${cur.dist}) from the priority queue and settle it.`
    }
  }
  if (frame.phase === 'relax') {
    const cur = frame.current
    const n = frame.neighbor
    return {
      zh: `松弛 ${pos(n)}：经 ${pos(cur)} 加代价 +${n.weight}，距离从 ${fmtDist(n.oldDist)} 降至 ${n.newDist}。`,
      en: `Relax ${pos(n)}: via ${pos(cur)} (+${n.weight}), distance drops from ${fmtDist(n.oldDist)} to ${n.newDist}.`
    }
  }
  if (frame.phase === 'skip') {
    const n = frame.neighbor
    return {
      zh: `检查 ${pos(n)}：候选距离 ${n.newDist} 不优于现有 ${fmtDist(n.oldDist)}，保持不变。`,
      en: `Check ${pos(n)}: candidate ${n.newDist} does not beat current ${fmtDist(n.oldDist)}; keep existing.`
    }
  }
  if (frame.phase === 'found') {
    return {
      zh: `到达终点 ${pos(GOAL)}！最短路径总代价为 ${frame.totalCost}，共经过 ${frame.path.length} 格。`,
      en: `Reached goal ${pos(GOAL)}! Minimum total cost is ${frame.totalCost} across ${frame.path.length} cells.`
    }
  }
  return {
    zh: '优先队列已空，终点被墙完全隔开，无法到达。',
    en: 'The priority queue is empty; walls block every path to the goal.'
  }
}
