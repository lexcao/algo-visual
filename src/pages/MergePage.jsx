import React, { useMemo, useState } from 'react'
import CodeBlock from '../components/CodeBlock'
import catalog from '../seo/catalog.json'
import { formatError, lengthError, parseInts } from '../algorithms/parse'
import { MERGE_CODE, describeMerge, mergeInitial, mergeSteps } from '../algorithms/merge'
import MergeBoard from '../studio/MergeBoard'
import Editor from '../studio/Editor'
import Player from '../studio/Player'
import Study, { Complexity } from '../studio/Study'
import Trace, { ValueLine } from '../studio/Trace'
import { usePlayback } from '../studio/usePlayback'

const route = catalog.routes.find(item => item.id === 'merge-sort')
const DEFAULT = '8 3 5 1 9 2 7 4'
const BOUNDS = { min: 2, max: 10 }

function readSequence (text) {
  const parsed = parseInts(text)
  if (!parsed.ok) return parsed
  return lengthError(parsed.nums, BOUNDS.min, BOUNDS.max)
}

export default function MergePage () {
  const [draft, setDraft] = useState(DEFAULT)
  const [applied, setApplied] = useState(DEFAULT)
  const [error, setError] = useState(null)
  const parsed = useMemo(() => readSequence(applied), [applied])
  const nums = parsed.ok ? parsed.nums : []
  const frames = useMemo(() => {
    const next = readSequence(applied)
    return next.ok ? mergeSteps(next.nums) : []
  }, [applied])
  const play = usePlayback(frames)
  const view = play.frame || mergeInitial(nums)
  const status = describeMerge(play.frame || mergeInitial(nums))
  const detail = view.phase === 'done' ? '整段已排序' : `区间 ${view.lo}–${view.hi}`

  function onApply (event) {
    event.preventDefault()
    const next = readSequence(draft)
    if (!next.ok) {
      setError(formatError(next, BOUNDS))
      return
    }
    setError(null)
    const text = next.nums.join(' ')
    setDraft(text)
    setApplied(text)
  }

  return (
    <Study route={route}>
      <Editor
        label="序列"
        value={draft}
        onChange={setDraft}
        onSubmit={onApply}
        error={error}
      />
      <ul className="legend merge-legend">
        <li><i className="swatch merge-swatch-active" aria-hidden="true"/>当前处理</li>
        <li><i className="swatch merge-swatch-pending" aria-hidden="true"/>待处理</li>
        <li><i className="swatch merge-swatch-sorted" aria-hidden="true"/>已有序</li>
      </ul>
      <MergeBoard frame={view}/>
      <Player
        stepCount={play.stepCount}
        playing={play.playing}
        done={play.done}
        speed={play.speed}
        status={status}
        detail={detail}
        onToggle={play.toggle}
        onStep={play.step}
        onReset={play.reset}
        onSpeed={play.setSpeed}
      />
      <Complexity route={route}/>
      <CodeBlock code={MERGE_CODE} line={play.frame ? play.frame.line : -1}/>
      <Trace
        frames={frames}
        index={play.index}
        describe={describeMerge}
        picture={frame => <ValueLine values={frame.values} hot={frame.hot}/>}
      />
    </Study>
  )
}
