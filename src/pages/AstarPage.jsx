import React, { useMemo, useState } from 'react'
import CodeBlock from '../components/CodeBlock'
import catalog from '../seo/catalog.json'
import {
  DIJKSTRA_CODE,
  DIJKSTRA_PRESETS,
  cloneWeights,
  createEmptyWeights,
  cycleTerrain,
  describeDijkstra,
  dijkstraInitial,
  dijkstraSteps,
  randomWeights
} from '../algorithms/dijkstra'
import {
  ASTAR_CODE,
  astarInitial,
  astarSteps,
  compareSearches,
  describeAstar
} from '../algorithms/astar'
import AstarBoard from '../studio/AstarBoard'
import Player from '../studio/Player'
import Study, { Complexity } from '../studio/Study'
import Trace from '../studio/Trace'
import WeightedGridBoard from '../studio/WeightedGridBoard'
import { usePlayback } from '../studio/usePlayback'

const route = catalog.routes.find(item => item.id === 'astar')

const VIEWS = [
  { id: 'astar', labelZh: 'A*', labelEn: 'A*' },
  { id: 'dijkstra', labelZh: 'Dijkstra 对照', labelEn: 'Dijkstra' },
  { id: 'both', labelZh: '并排对比', labelEn: 'Side by side' }
]

export default function AstarPage () {
  const [presetId, setPresetId] = useState(DIJKSTRA_PRESETS[0].id)
  const [weights, setWeights] = useState(() => cloneWeights(DIJKSTRA_PRESETS[0].weights))
  const [viewMode, setViewMode] = useState('astar')

  const weightKey = useMemo(() => weights.map(row => row.join(',')).join('|'), [weights])
  const aFrames = useMemo(() => astarSteps(weights), [weightKey])
  const dFrames = useMemo(() => dijkstraSteps(weights), [weightKey])
  const compare = useMemo(() => compareSearches(weights), [weightKey])
  const showDijkstra = viewMode === 'dijkstra'
  const frames = showDijkstra ? dFrames : aFrames
  const play = usePlayback(frames)
  const aInit = useMemo(() => astarInitial(), [])
  const dInit = useMemo(() => dijkstraInitial(weights), [weightKey])

  const aView = showDijkstra ? aFrames[aFrames.length - 1] : (play.frame || aInit)
  const dView = showDijkstra ? (play.frame || dInit) : dFrames[dFrames.length - 1]
  const status = showDijkstra
    ? describeDijkstra(play.frame || dInit)
    : describeAstar(play.frame || aInit)

  function onCycle (r, c) {
    setPresetId('custom')
    setWeights(current => {
      const next = cloneWeights(current)
      next[r][c] = cycleTerrain(next[r][c])
      return next
    })
  }

  function applyPreset (preset) {
    setPresetId(preset.id)
    setWeights(cloneWeights(preset.weights))
  }

  const saved = compare.dijkstraSettled - compare.astarSettled
  const detail = showDijkstra
    ? (dView.totalCost !== null ? `最短总代价 ${dView.totalCost}` : `队列 ${dView.pq.length} · 已定 ${dView.settled.length}`)
    : (aView.totalCost !== null ? `最短总代价 ${aView.totalCost}` : `开放 ${aView.open.length} · 已定 ${aView.settled.length}`)

  const astarBoard = (
    <AstarBoard
      weights={weights}
      onCycle={onCycle}
      current={aView.current}
      neighbor={aView.neighbor}
      open={aView.open}
      settled={aView.settled}
      g={aView.g}
      h={aView.h}
      f={aView.f}
      path={aView.path}
      found={aView.phase === 'found'}
    />
  )

  const dijkstraBoard = (
    <WeightedGridBoard
      weights={weights}
      onCycle={onCycle}
      current={dView.current}
      neighbor={dView.neighbor}
      pq={dView.pq}
      settled={dView.settled}
      dist={dView.dist}
      path={dView.path}
      found={dView.phase === 'found'}
    />
  )

  return (
    <Study route={route}>
      <div className="preset-bar" role="group" aria-label="地形预设">
        {DIJKSTRA_PRESETS.map(preset => (
          <button
            key={preset.id}
            type="button"
            className="preset-btn"
            aria-pressed={presetId === preset.id}
            onClick={() => applyPreset(preset)}
          >
            <span>{preset.labelZh}</span>
            <span className="preset-en" lang="en">{preset.labelEn}</span>
          </button>
        ))}
        <button type="button" className="preset-btn" onClick={() => { setPresetId('random'); setWeights(randomWeights()) }}>
          <span>随机地形</span>
          <span className="preset-en" lang="en">Random</span>
        </button>
        <button type="button" className="preset-btn" onClick={() => { setPresetId('clear'); setWeights(createEmptyWeights()) }}>
          <span>全平地</span>
          <span className="preset-en" lang="en">Flat</span>
        </button>
      </div>

      <div className="compare-bar">
        <div className="speed" role="group" aria-label="对照视图">
          {VIEWS.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={viewMode === item.id}
              onClick={() => setViewMode(item.id)}
            >
              {item.labelZh}
            </button>
          ))}
        </div>
        <dl className="compare-stats" aria-label="已确定格子数对照">
          <div>
            <dt>A* 已确定 <span lang="en">settled</span></dt>
            <dd data-testid="astar-settled">{compare.astarSettled}</dd>
          </div>
          <div>
            <dt>Dijkstra 已确定 <span lang="en">settled</span></dt>
            <dd data-testid="dijkstra-settled">{compare.dijkstraSettled}</dd>
          </div>
          <div>
            <dt>最短代价 <span lang="en">cost</span></dt>
            <dd data-testid="compare-cost">
              {compare.astarFound ? `${compare.astarCost} / ${compare.dijkstraCost}` : '—'}
            </dd>
          </div>
        </dl>
      </div>
      <p className="compare-note" data-testid="compare-note">
        {compare.astarFound
          ? (saved > 0
            ? `同一地形跑完后，A* 比 Dijkstra 少确定 ${saved} 个格子，路径代价相同。`
            : saved === 0
              ? '同一地形跑完后，两者确定的格子数相同，路径代价相同。'
              : `同一地形跑完后，A* 确定了 ${compare.astarSettled} 个格子，Dijkstra 确定了 ${compare.dijkstraSettled} 个，路径代价相同。`)
          : '终点不可达：两种搜索都会确定所有能走到的格子。'}
      </p>
      <p className="compare-note" lang="en">
        {compare.astarFound
          ? `On this terrain, A* settled ${compare.astarSettled} cells and Dijkstra settled ${compare.dijkstraSettled}; both paths cost ${compare.astarCost}.`
          : 'The goal is unreachable: both searches settle every reachable cell.'}
      </p>
      <p className="compare-note">
        启发函数 h = 到终点的曼哈顿距离 × 1。可通行格子的最小代价是 1，所以 h 不会高估剩余代价，可采纳且一致，A* 得到的仍是最短路。格子里上方是 f，下方是 g+h。
      </p>
      <p className="compare-note" lang="en">
        Heuristic h = Manhattan distance to the goal × 1. Every passable cell costs at least 1, so h never overestimates the remaining cost; it is admissible and consistent, and A* still finds a shortest path. Each cell shows f on top and g+h below.
      </p>

      <ul className="legend">
        <li><i className="swatch swatch-flat" aria-hidden="true"/>平地 1 <span lang="en">cost 1</span></li>
        <li><i className="swatch swatch-sand" aria-hidden="true"/>沙地 3 <span lang="en">cost 3</span></li>
        <li><i className="swatch swatch-ridge" aria-hidden="true"/>山地 5 <span lang="en">cost 5</span></li>
        <li><i className="swatch swatch-wall" aria-hidden="true"/>墙 <span lang="en">wall</span></li>
        <li><i className="swatch swatch-frontier" aria-hidden="true"/>开放列表 <span lang="en">open</span></li>
        <li><i className="swatch swatch-seen" aria-hidden="true"/>已确定 <span lang="en">settled</span></li>
        <li><i className="swatch swatch-mid" aria-hidden="true"/>当前 / 最短路 <span lang="en">active / path</span></li>
      </ul>

      {viewMode === 'both' ? (
        <div className="compare-boards">
          <figure>
            <figcaption>
              <span>A* 最终结果</span>
              <span lang="en">A* final · settled {compare.astarSettled}</span>
            </figcaption>
            {astarBoardFinal(weights, aFrames, onCycle)}
          </figure>
          <figure>
            <figcaption>
              <span>Dijkstra 最终结果</span>
              <span lang="en">Dijkstra final · settled {compare.dijkstraSettled}</span>
            </figcaption>
            <WeightedGridBoard
              weights={weights}
              onCycle={onCycle}
              current={null}
              neighbor={null}
              pq={[]}
              settled={dFrames[dFrames.length - 1].settled}
              dist={dFrames[dFrames.length - 1].dist}
              path={dFrames[dFrames.length - 1].path}
              found={dFrames[dFrames.length - 1].phase === 'found'}
            />
          </figure>
        </div>
      ) : showDijkstra ? dijkstraBoard : astarBoard}

      {showDijkstra ? (
        <div className="frontier-row" aria-label="优先队列">
          <span className="k">优先队列 (PQ)</span>
          {dView.pq.length === 0 ? <span className="chip is-quiet">空</span> : dView.pq.slice(0, 8).map((item, idx) => (
            <span key={item.r + ',' + item.c + ':' + item.dist + ':' + idx} className={'chip' + (idx === 0 ? ' is-next' : '')}>
              ({item.r + 1},{item.c + 1})·{item.dist}
            </span>
          ))}
        </div>
      ) : (
        <div className="frontier-row" aria-label="开放列表">
          <span className="k">开放列表 (Open)</span>
          {(viewMode === 'both' ? aFrames[aFrames.length - 1].open : aView.open).length === 0 ? (
            <span className="chip is-quiet">空</span>
          ) : (viewMode === 'both' ? aFrames[aFrames.length - 1].open : aView.open).slice(0, 8).map((item, idx) => (
            <span
              key={item.r + ',' + item.c + ':' + item.f + ':' + idx}
              className={'chip' + (idx === 0 ? ' is-next' : '')}
            >
              ({item.r + 1},{item.c + 1})·f{item.f}
            </span>
          ))}
        </div>
      )}

      <Player
        stepCount={play.stepCount}
        playing={play.playing}
        done={play.done}
        speed={play.speed}
        status={status}
        detail={detail}
        onToggle={play.toggle}
        onStep={play.step}
        onPrev={play.stepBack}
        canPrev={play.canStepBack}
        onReset={play.reset}
        onSpeed={play.setSpeed}
      />

      <Complexity route={route}/>
      <CodeBlock code={showDijkstra ? DIJKSTRA_CODE : ASTAR_CODE} line={play.frame ? play.frame.line : -1}/>
      <Trace
        frames={frames}
        index={play.index}
        describe={showDijkstra ? describeDijkstra : describeAstar}
        picture={frame => (
          <p className="value-line">
            <span className="is-hot">已定 {frame.settled.length}</span>
            {frame.totalCost !== null ? <span>总代价 {frame.totalCost}</span> : null}
          </p>
        )}
      />
    </Study>
  )
}

function astarBoardFinal (weights, aFrames, onCycle) {
  const last = aFrames[aFrames.length - 1]
  return (
    <AstarBoard
      weights={weights}
      onCycle={onCycle}
      current={last.current}
      neighbor={null}
      open={last.open}
      settled={last.settled}
      g={last.g}
      h={last.h}
      f={last.f}
      path={last.path}
      found={last.phase === 'found'}
    />
  )
}
