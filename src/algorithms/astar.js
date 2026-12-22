import {
  COLS,
  GOAL,
  ROWS,
  START,
  cloneWeights,
  dijkstraSteps
} from './dijkstra'

export { COLS, GOAL, ROWS, START }

// Heuristic: Manhattan distance × the cheapest passable terrain cost (1).
// Every move costs at least 1, so h never overestimates the remaining cost:
// it is admissible and consistent, and A* returns an optimal path.
export const MIN_COST = 1

export const ASTAR_CODE = `function astar(grid, start, goal) {
  const g = initInfinity(grid)
  g[start] = 0
  const open = [{ cell: start, f: h(start) }]
  const closed = new Set()
  while (open.length > 0) {
    const cur = popMinF(open)
    if (closed.has(cur.cell)) continue
    closed.add(cur.cell)
    if (same(cur.cell, goal)) return rebuildPath(goal)
    for (const next of neighbors(grid, cur.cell)) {
      const cand = g[cur.cell] + grid[next.r][next.c]
      if (cand < g[next]) {
        g[next] = cand
        f[next] = cand + h(next)
        prev[next] = cur.cell
        open.push({ cell: next, f: f[next] })
      }
    }
  }
  return []
}
`

const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]]

function keyOf (r, c) {
  return r + ',' + c
}

export function heuristic (r, c) {
  return (Math.abs(GOAL.r - r) + Math.abs(GOAL.c - c)) * MIN_COST
}

function grid (fill) {
  const out = []
  for (let r = 0; r < ROWS; r++) out.push(new Array(COLS).fill(fill))
  return out
}

function clone (m) {
  return m.map(row => row.slice())
}

function sortOpen (open) {
  return open
    .slice()
    .sort((a, b) => a.f - b.f || a.h - b.h || a.r - b.r || a.c - b.c)
    .map(item => ({ r: item.r, c: item.c, g: item.g, h: item.h, f: item.f }))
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

function heuristicGrid () {
  const out = grid(0)
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) out[r][c] = heuristic(r, c)
  }
  return out
}

export function astarInitial () {
  return {
    algo: 'astar',
    phase: 'idle',
    line: 1,
    current: null,
    neighbor: null,
    settled: [],
    open: [],
    g: grid(Infinity),
    h: heuristicGrid(),
    f: grid(Infinity),
    path: [],
    totalCost: null
  }
}

export function astarSteps (weights) {
  const terrain = cloneWeights(weights)
  terrain[START.r][START.c] = 1
  terrain[GOAL.r][GOAL.c] = Math.max(1, terrain[GOAL.r][GOAL.c] || 1)

  const g = grid(Infinity)
  const h = heuristicGrid()
  const f = grid(Infinity)
  g[START.r][START.c] = 0
  f[START.r][START.c] = h[START.r][START.c]

  const closedSet = new Set()
  const settled = []
  const parent = new Map()
  const open = [{
    r: START.r,
    c: START.c,
    g: 0,
    h: h[START.r][START.c],
    f: f[START.r][START.c]
  }]
  const frames = []

  function snap (patch) {
    frames.push({
      algo: 'astar',
      current: null,
      neighbor: null,
      settled: settled.map(cell => ({ r: cell.r, c: cell.c })),
      open: sortOpen(open.filter(item => !closedSet.has(keyOf(item.r, item.c)))),
      g: clone(g),
      h: clone(h),
      f: clone(f),
      path: [],
      totalCost: null,
      ...patch
    })
  }

  snap({ phase: 'init', line: 4, current: { r: START.r, c: START.c } })

  while (open.length > 0) {
    open.sort((a, b) => a.f - b.f || a.h - b.h || a.r - b.r || a.c - b.c)
    const cur = open.shift()
    const curKey = keyOf(cur.r, cur.c)
    if (closedSet.has(curKey)) continue

    closedSet.add(curKey)
    settled.push({ r: cur.r, c: cur.c })
    const current = { r: cur.r, c: cur.c, g: g[cur.r][cur.c], h: h[cur.r][cur.c], f: cur.f }

    if (cur.r === GOAL.r && cur.c === GOAL.c) {
      snap({
        phase: 'found',
        line: 10,
        current,
        path: rebuildPath(parent, cur),
        totalCost: g[cur.r][cur.c]
      })
      return frames
    }

    snap({ phase: 'pop', line: 7, current })

    for (let i = 0; i < DIRS.length; i++) {
      const nr = cur.r + DIRS[i][0]
      const nc = cur.c + DIRS[i][1]
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue
      const weight = terrain[nr][nc]
      if (weight === 0) continue
      const nKey = keyOf(nr, nc)
      if (closedSet.has(nKey)) continue

      const oldG = g[nr][nc]
      const cand = g[cur.r][cur.c] + weight
      const neighbor = {
        r: nr,
        c: nc,
        weight,
        oldG,
        newG: cand,
        h: h[nr][nc],
        newF: cand + h[nr][nc]
      }
      if (cand < oldG) {
        g[nr][nc] = cand
        f[nr][nc] = cand + h[nr][nc]
        parent.set(nKey, { r: cur.r, c: cur.c })
        open.push({ r: nr, c: nc, g: cand, h: h[nr][nc], f: f[nr][nc] })
        snap({ phase: 'relax', line: 15, current, neighbor })
      } else {
        snap({ phase: 'skip', line: 13, current, neighbor })
      }
    }
  }

  snap({ phase: 'missing', line: 20 })
  return frames
}

// Runs both searches on the same terrain and reports what each really settled.
export function compareSearches (weights) {
  const a = astarSteps(weights)
  const d = dijkstraSteps(weights)
  const aLast = a[a.length - 1]
  const dLast = d[d.length - 1]
  return {
    astarSettled: aLast.settled.length,
    dijkstraSettled: dLast.settled.length,
    astarCost: aLast.totalCost,
    dijkstraCost: dLast.totalCost,
    astarFound: aLast.phase === 'found',
    dijkstraFound: dLast.phase === 'found'
  }
}

function pos (cell) {
  return '(' + (cell.r + 1) + ', ' + (cell.c + 1) + ')'
}

function fmt (value) {
  return Number.isFinite(value) ? String(value) : '∞'
}

export function describeAstar (frame) {
  if (!frame || frame.phase === 'idle') {
    return {
      zh: '点格子切换地形（平地 1 / 沙地 3 / 山地 5 / 墙）。A* 按 f = g + h 取开放列表中最小的格子，h 为到终点的曼哈顿距离。',
      en: 'Click cells to cycle terrain (cost 1, 3, 5, wall). A* expands the open-list cell with the smallest f = g + h, where h is the Manhattan distance to the goal.'
    }
  }
  if (frame.phase === 'init') {
    return {
      zh: `初始化：起点 (1, 1) 的 g = 0，h = ${heuristic(START.r, START.c)}，f = ${heuristic(START.r, START.c)}，放入开放列表。`,
      en: `Initialize: start (1, 1) has g = 0, h = ${heuristic(START.r, START.c)}, f = ${heuristic(START.r, START.c)}; push it onto the open list.`
    }
  }
  const cur = frame.current
  if (frame.phase === 'pop') {
    return {
      zh: `取出 f 最小的 ${pos(cur)}：g = ${cur.g}，h = ${cur.h}，f = ${cur.f}，标记为已确定。`,
      en: `Pop ${pos(cur)} with the smallest f: g = ${cur.g}, h = ${cur.h}, f = ${cur.f}; mark it closed.`
    }
  }
  const n = frame.neighbor
  if (frame.phase === 'relax') {
    return {
      zh: `更新 ${pos(n)}：g 从 ${fmt(n.oldG)} 降为 ${n.newG}，h = ${n.h}，f = ${n.newG} + ${n.h} = ${n.newF}，加入开放列表。`,
      en: `Update ${pos(n)}: g drops from ${fmt(n.oldG)} to ${n.newG}, h = ${n.h}, f = ${n.newG} + ${n.h} = ${n.newF}; add it to the open list.`
    }
  }
  if (frame.phase === 'skip') {
    return {
      zh: `检查 ${pos(n)}：候选 g = ${n.newG} 不优于现有 g = ${fmt(n.oldG)}，保持不变。`,
      en: `Check ${pos(n)}: candidate g = ${n.newG} does not beat current g = ${fmt(n.oldG)}; keep it.`
    }
  }
  if (frame.phase === 'found') {
    return {
      zh: `到达终点 ${pos(GOAL)}，最短路径总代价 ${frame.totalCost}，共 ${frame.path.length} 格；A* 已确定 ${frame.settled.length} 个格子。`,
      en: `Reached goal ${pos(GOAL)} with minimum cost ${frame.totalCost} across ${frame.path.length} cells; A* settled ${frame.settled.length} cells.`
    }
  }
  return {
    zh: '开放列表已空，终点被墙完全隔开，无法到达。',
    en: 'The open list is empty; walls block every path to the goal.'
  }
}
