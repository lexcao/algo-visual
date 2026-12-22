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
import Player from '../studio/Player'
import Study, { Complexity } from '../studio/Study'
import Trace from '../studio/Trace'
import WeightedGridBoard from '../studio/WeightedGridBoard'
import { usePlayback } from '../studio/usePlayback'

const route = catalog.routes.find(item => item.id === 'dijkstra')

export default function DijkstraPage () {
  const [presetId, setPresetId] = useState(DIJKSTRA_PRESETS[0].id)
  const [weights, setWeights] = useState(() => cloneWeights(DIJKSTRA_PRESETS[0].weights))

  const weightKey = useMemo(() => weights.map(r => r.join(',')).join('|'), [weights])
  const frames = useMemo(() => dijkstraSteps(weights), [weightKey])
  const play = usePlayback(frames)
  const initial = useMemo(() => dijkstraInitial(weights), [weightKey])
  const view = play.frame || initial
  const status = describeDijkstra(play.frame || initial)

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

  function onRandom () {
    setPresetId('random')
    setWeights(randomWeights())
  }

  function onClear () {
    setPresetId('clear')
    setWeights(createEmptyWeights())
  }

  const pqSummary = view.totalCost !== null
    ? `最短总代价 ${view.totalCost}`
    : `队列 ${view.pq.length} · 已定 ${view.settled.length}`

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
        <button type="button" className="preset-btn" onClick={onRandom}>
          <span>随机地形</span>
          <span className="preset-en" lang="en">Random</span>
        </button>
        <button type="button" className="preset-btn" onClick={onClear}>
          <span>全平地</span>
          <span className="preset-en" lang="en">Flat</span>
        </button>
      </div>

      <ul className="legend">
        <li><i className="swatch swatch-flat" aria-hidden="true"/>平地 1 <span lang="en">cost 1</span></li>
        <li><i className="swatch swatch-sand" aria-hidden="true"/>沙地 3 <span lang="en">cost 3</span></li>
        <li><i className="swatch swatch-ridge" aria-hidden="true"/>山地 5 <span lang="en">cost 5</span></li>
        <li><i className="swatch swatch-wall" aria-hidden="true"/>墙 <span lang="en">wall</span></li>
        <li><i className="swatch swatch-frontier" aria-hidden="true"/>队列中 <span lang="en">in PQ</span></li>
        <li><i className="swatch swatch-seen" aria-hidden="true"/>已确定 <span lang="en">settled</span></li>
        <li><i className="swatch swatch-mid" aria-hidden="true"/>当前 / 最短路 <span lang="en">active / path</span></li>
      </ul>

      <WeightedGridBoard
        weights={weights}
        onCycle={onCycle}
        current={view.current}
        neighbor={view.neighbor}
        pq={view.pq}
        settled={view.settled}
        dist={view.dist}
        path={view.path}
        found={view.phase === 'found'}
      />

      <div className="frontier-row" aria-label="优先队列">
        <span className="k">优先队列 (PQ)</span>
        {view.pq.length === 0 ? (
          <span className="chip is-quiet">空</span>
        ) : view.pq.slice(0, 8).map((item, idx) => (
          <span
            key={item.r + ',' + item.c + ':' + item.dist + ':' + idx}
            className={'chip' + (idx === 0 ? ' is-next' : '')}
          >
            ({item.r + 1},{item.c + 1})·{item.dist}
          </span>
        ))}
        {view.pq.length > 8 ? (
          <span className="chip is-quiet">+{view.pq.length - 8}</span>
        ) : null}
      </div>

      <Player
        stepCount={play.stepCount}
        playing={play.playing}
        done={play.done}
        speed={play.speed}
        status={status}
        detail={pqSummary}
        onToggle={play.toggle}
        onStep={play.step}
        onPrev={play.stepBack}
        canPrev={play.canStepBack}
        onReset={play.reset}
        onSpeed={play.setSpeed}
      />

      <Complexity route={route}/>
      <CodeBlock code={DIJKSTRA_CODE} line={play.frame ? play.frame.line : -1}/>
      <Trace
        frames={frames}
        index={play.index}
        describe={describeDijkstra}
        picture={frame => (
          <p className="value-line">
            <span className="is-hot">队列 {frame.pq.length}</span>
            <span>已定 {frame.settled.length}</span>
            {frame.totalCost !== null ? <span>总代价 {frame.totalCost}</span> : null}
          </p>
        )}
      />
    </Study>
  )
}
