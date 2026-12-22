import React from 'react'
import { COLS, GOAL, ROWS, START } from '../algorithms/dijkstra'

function includes (list, r, c) {
  for (let i = 0; i < list.length; i++) {
    if (list[i].r === r && list[i].c === c) return true
  }
  return false
}

function terrainLabel (w) {
  if (w === 0) return '墙'
  if (w === 3) return '沙 3'
  if (w === 5) return '山 5'
  return '1'
}

export default function WeightedGridBoard ({
  weights,
  onCycle,
  current,
  neighbor,
  pq,
  settled,
  dist,
  path,
  found
}) {
  const cells = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const w = weights[r][c]
      const isStart = r === START.r && c === START.c
      const isGoal = r === GOAL.r && c === GOAL.c
      const isWall = w === 0 && !isStart && !isGoal
      const isCurrent = current && current.r === r && current.c === c
      const isNeighbor = neighbor && neighbor.r === r && neighbor.c === c
      const onPath = found && includes(path, r, c)
      const inPq = includes(pq, r, c)
      const isSettled = includes(settled, r, c)
      const d = dist && dist[r] ? dist[r][c] : Infinity
      const distText = Number.isFinite(d) ? String(d) : '∞'

      const className = [
        'cell',
        'wcell',
        isWall ? 'is-wall' : w === 5 ? 'is-ridge' : w === 3 ? 'is-sand' : '',
        isCurrent || onPath ? 'is-current' : '',
        !isCurrent && !onPath && isNeighbor ? 'is-neighbor' : '',
        !isCurrent && !onPath && !isNeighbor && inPq ? 'is-frontier' : '',
        !isCurrent && !onPath && !isNeighbor && !inPq && isSettled ? 'is-seen' : ''
      ].filter(Boolean).join(' ')

      let aria = `第 ${r + 1} 行第 ${c + 1} 列`
      if (isStart) aria += '，起点'
      else if (isGoal) aria += '，终点'
      else if (isWall) aria += '，墙，点击切回平地'
      else aria += `，代价 ${w}，点击切换地形`
      if (!isWall) aria += `，当前最短距离 ${distText}`

      cells.push(
        <button
          key={r + ',' + c}
          type="button"
          className={className}
          disabled={isStart || isGoal}
          aria-label={aria}
          onClick={() => onCycle(r, c)}
        >
          <span className="wcell-tag">
            {isStart ? '起' : isGoal ? '终' : terrainLabel(w)}
          </span>
          <span className="wcell-dist">
            {isWall ? '×' : distText}
          </span>
        </button>
      )
    }
  }

  return (
    <div className="board board-weighted" role="grid" aria-label="加权网格">
      {cells}
    </div>
  )
}
