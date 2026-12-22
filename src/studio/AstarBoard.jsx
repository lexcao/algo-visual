import React from 'react'
import { COLS, GOAL, ROWS, START } from '../algorithms/dijkstra'

function indexIn (list, r, c) {
  if (!list) return -1
  for (let i = 0; i < list.length; i++) {
    if (list[i].r === r && list[i].c === c) return i
  }
  return -1
}

function terrainName (w) {
  if (w === 0) return '墙'
  if (w === 3) return '沙地 (代价 3)'
  if (w === 5) return '山地 (代价 5)'
  return '平地 (代价 1)'
}

function fmt (value) {
  return Number.isFinite(value) ? String(value) : '∞'
}

export default function AstarBoard ({
  weights,
  onCycle,
  current,
  neighbor,
  open,
  settled,
  g,
  h,
  f,
  path,
  found,
  compact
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
      const pathIdx = found ? indexIn(path, r, c) : -1
      const onPath = pathIdx !== -1
      const inOpen = indexIn(open, r, c) !== -1
      const isSettled = indexIn(settled, r, c) !== -1
      const gv = g[r][c]
      const hv = h[r][c]
      const fv = f[r][c]
      const discovered = Number.isFinite(gv) && !isWall

      const className = [
        'cell',
        'wcell',
        'acell',
        compact ? 'is-compact' : '',
        isStart ? 'is-start' : '',
        isGoal ? 'is-goal' : '',
        isWall ? 'is-wall' : w === 5 ? 'is-ridge' : w === 3 ? 'is-sand' : '',
        onPath ? 'is-path' : '',
        !onPath && isCurrent ? 'is-current' : '',
        !onPath && !isCurrent && isNeighbor ? 'is-neighbor' : '',
        !onPath && !isCurrent && !isNeighbor && inOpen ? 'is-frontier' : '',
        !onPath && !isCurrent && !isNeighbor && !inOpen && isSettled ? 'is-seen' : ''
      ].filter(Boolean).join(' ')

      let aria = `第 ${r + 1} 行第 ${c + 1} 列`
      if (isStart) aria += '，起点'
      else if (isGoal) aria += '，终点'
      else if (isWall) aria += '，墙，点击切回平地'
      else aria += `，${terrainName(w)}，点击切换地形`
      if (!isWall) aria += `，g ${fmt(gv)}，h ${hv}，f ${fmt(fv)}`

      const title = isWall
        ? `第 ${r + 1} 行第 ${c + 1} 列 · 墙（点击切回平地）`
        : `第 ${r + 1} 行第 ${c + 1} 列 · ${terrainName(w)} · f=${fmt(fv)} (g=${fmt(gv)} + h=${hv})`

      const cornerBadge = isStart
        ? <span className="cell-pin cell-pin-start">起</span>
        : isGoal
          ? <span className="cell-pin cell-pin-goal">终</span>
          : !isWall && (w === 3 || w === 5)
            ? <span className="cell-cost">{w}</span>
            : null

      let body = null
      if (isWall) {
        body = <span className="cell-wall-mark" aria-hidden="true"/>
      } else if (discovered) {
        body = compact ? (
          <span className="acell-f">{fmt(fv)}</span>
        ) : (
          <>
            <span className="acell-f">{fmt(fv)}</span>
            <span className="acell-gh">{fmt(gv)}+{hv}</span>
          </>
        )
      } else if (isStart || isGoal) {
        body = <span className="cell-endpoint">{isStart ? '起' : '终'}</span>
      }

      cells.push(
        <button
          key={r + ',' + c}
          type="button"
          className={className}
          style={onPath ? { '--path-i': pathIdx } : undefined}
          disabled={isStart || isGoal}
          aria-label={aria}
          title={title}
          onClick={() => onCycle(r, c)}
        >
          {(discovered || (!isStart && !isGoal)) ? cornerBadge : null}
          {body}
        </button>
      )
    }
  }

  return (
    <div className="board board-weighted" role="grid" aria-label={compact ? 'A* 对比网格' : 'A* 网格'}>
      {cells}
    </div>
  )
}
