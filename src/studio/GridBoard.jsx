import React from 'react'
import { COLS, GOAL, ROWS, START } from '../algorithms/grid'

function indexIn (list, r, c) {
  if (!list) return -1
  for (let i = 0; i < list.length; i++) {
    if (list[i].r === r && list[i].c === c) return i
  }
  return -1
}

export default function GridBoard ({
  walls,
  onToggle,
  current,
  frontier,
  visited,
  path,
  found
}) {
  const wallSet = new Set(walls)
  const cells = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const key = r + ',' + c
      const isStart = r === START.r && c === START.c
      const isGoal = r === GOAL.r && c === GOAL.c
      const isWall = wallSet.has(key)
      const isCurrent = current && current.r === r && current.c === c
      const pathIdx = found ? indexIn(path, r, c) : -1
      const onPath = pathIdx !== -1
      const inFrontier = indexIn(frontier, r, c) !== -1
      const wasVisited = indexIn(visited, r, c) !== -1
      const className = [
        'cell',
        isStart ? 'is-start' : '',
        isGoal ? 'is-goal' : '',
        isWall ? 'is-wall' : '',
        onPath ? 'is-path' : '',
        !onPath && isCurrent ? 'is-current' : '',
        !onPath && !isCurrent && inFrontier ? 'is-frontier' : '',
        !onPath && !isCurrent && !inFrontier && wasVisited ? 'is-seen' : ''
      ].filter(Boolean).join(' ')
      let name = `第 ${r + 1} 行第 ${c + 1} 列`
      if (isStart) name += '，起点'
      else if (isGoal) name += '，终点'
      else if (isWall) name += '，墙，点击拆掉'
      else name += '，空地，点击加墙'
      cells.push(
        <button
          key={key}
          type="button"
          className={className}
          style={onPath ? { '--path-i': pathIdx } : undefined}
          aria-pressed={isWall}
          disabled={isStart || isGoal}
          aria-label={name}
          onClick={() => onToggle(r, c)}
        >
          {isStart ? (
            <span className="cell-endpoint">起</span>
          ) : isGoal ? (
            <span className="cell-endpoint">终</span>
          ) : isWall ? (
            <span className="cell-wall-mark" aria-hidden="true"/>
          ) : null}
        </button>
      )
    }
  }

  return (
    <div className="board" role="grid" aria-label="网格">
      {cells}
    </div>
  )
}
