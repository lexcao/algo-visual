import React, { useMemo, useState } from 'react'
import CodeBlock from '../components/CodeBlock'
import catalog from '../seo/catalog.json'
import {
  BST_INORDER_CODE,
  BST_INSERT_CODE,
  BST_PRESETS,
  BST_SEARCH_CODE,
  bstInitial,
  bstInorderSteps,
  bstInsertSteps,
  bstSearchSteps,
  describeBst,
  randomBstValues
} from '../algorithms/bst'
import Player from '../studio/Player'
import Study, { Complexity } from '../studio/Study'
import Trace from '../studio/Trace'
import TreeBoard from '../studio/TreeBoard'
import { usePlayback } from '../studio/usePlayback'

const route = catalog.routes.find(item => item.id === 'bst')

const MODES = [
  { id: 'search', labelZh: '查找', labelEn: 'Search' },
  { id: 'insert', labelZh: '插入', labelEn: 'Insert' },
  { id: 'inorder', labelZh: '中序遍历', labelEn: 'Inorder' }
]

export default function BstPage () {
  const [presetId, setPresetId] = useState(BST_PRESETS[0].id)
  const [values, setValues] = useState(() => BST_PRESETS[0].values.slice())
  const [mode, setMode] = useState('search')
  const [target, setTarget] = useState(BST_PRESETS[0].defaultSearch)
  const [draft, setDraft] = useState(String(BST_PRESETS[0].defaultSearch))
  const [error, setError] = useState(null)

  const valKey = values.join(',')
  const frames = useMemo(() => {
    if (mode === 'insert') return bstInsertSteps(values, target)
    if (mode === 'inorder') return bstInorderSteps(values)
    return bstSearchSteps(values, target)
  }, [valKey, mode, target])

  const play = usePlayback(frames)
  const initial = useMemo(() => bstInitial(values, mode, target), [valKey, mode, target])
  const view = play.frame || initial
  const status = describeBst(play.frame || initial)

  function onSwitchMode (nextMode) {
    setMode(nextMode)
    setError(null)
    const preset = BST_PRESETS.find(item => item.id === presetId)
    if (nextMode === 'insert') {
      const candidate = preset ? preset.defaultInsert : pickUnusedValue(values)
      setTarget(candidate)
      setDraft(String(candidate))
    } else if (nextMode === 'search') {
      const candidate = preset ? preset.defaultSearch : values[Math.min(2, values.length - 1)]
      setTarget(candidate)
      setDraft(String(candidate))
    }
  }

  function pickUnusedValue (list) {
    const set = new Set(list)
    for (let v = 35; v <= 85; v += 5) {
      if (!set.has(v)) return v
    }
    return 42
  }

  function applyPreset (preset) {
    setPresetId(preset.id)
    setValues(preset.values.slice())
    setError(null)
    const nextVal = mode === 'insert' ? preset.defaultInsert : preset.defaultSearch
    setTarget(nextVal)
    setDraft(String(nextVal))
  }

  function onRandom () {
    const next = randomBstValues()
    setPresetId('random')
    setValues(next)
    setError(null)
    const nextVal = mode === 'insert' ? pickUnusedValue(next) : next[Math.min(3, next.length - 1)]
    setTarget(nextVal)
    setDraft(String(nextVal))
  }

  function onApplyTarget (event) {
    event.preventDefault()
    const num = Number(draft.trim())
    if (!Number.isInteger(num) || num < 1 || num > 99) {
      setError({ zh: '请输入 1 到 99 的整数。', en: 'Enter an integer from 1 to 99.' })
      return
    }
    setError(null)
    setTarget(num)
  }

  function onSelectNode (val) {
    if (mode === 'inorder') return
    setError(null)
    setTarget(val)
    setDraft(String(val))
  }

  function onCommitInsert () {
    if (values.includes(target) || values.length >= 13) return
    const next = values.concat([target])
    setPresetId('custom')
    setValues(next)
    const nextCandidate = pickUnusedValue(next)
    setTarget(nextCandidate)
    setDraft(String(nextCandidate))
  }

  const canCommitInsert = mode === 'insert' && view.phase === 'inserted' && !values.includes(target) && values.length < 13
  const code = mode === 'insert' ? BST_INSERT_CODE : mode === 'inorder' ? BST_INORDER_CODE : BST_SEARCH_CODE
  const detail = mode === 'inorder'
    ? `已输出 ${view.output.length} / ${view.layout.nodes.length}`
    : `树高 ${view.layout.height} · 节点 ${view.layout.nodes.length}`

  return (
    <Study route={route}>
      <div className="bst-toolbar">
        <div className="speed" role="group" aria-label="操作模式">
          {MODES.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id}
              onClick={() => onSwitchMode(item.id)}
            >
              {item.labelZh}
            </button>
          ))}
        </div>
        <div className="preset-bar" role="group" aria-label="树形预设">
          {BST_PRESETS.map(preset => (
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
            <span>随机树</span>
            <span className="preset-en" lang="en">Random</span>
          </button>
        </div>
      </div>

      {mode !== 'inorder' ? (
        <form className="editor" onSubmit={onApplyTarget} noValidate>
          <div className="field field-short">
            <label htmlFor="bst-target">
              {mode === 'insert' ? '待插入值' : '查找目标'}
              <span lang="en">{mode === 'insert' ? 'Insert value' : 'Target'}</span>
            </label>
            <input
              id="bst-target"
              type="text"
              inputMode="numeric"
              value={draft}
              onChange={event => setDraft(event.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-ghost">应用</button>
          {canCommitInsert ? (
            <button type="button" className="btn btn-ghost" onClick={onCommitInsert}>
              保留到当前树
            </button>
          ) : null}
          {error ? (
            <p className="field-error" role="alert">
              {error.zh}
              <span lang="en">{error.en}</span>
            </p>
          ) : null}
        </form>
      ) : null}

      <ul className="legend">
        <li><i className="swatch swatch-mid" aria-hidden="true"/>当前 / 命中 <span lang="en">active</span></li>
        <li><i className="swatch swatch-frontier" aria-hidden="true"/>比较路径 / 栈 <span lang="en">path / stack</span></li>
        <li><i className="swatch swatch-seen" aria-hidden="true"/>已访问 / 已输出 <span lang="en">visited</span></li>
      </ul>

      <TreeBoard
        layout={view.layout}
        currentId={view.currentId}
        visitedIds={view.visitedIds}
        pathIds={view.pathIds}
        foundId={view.foundId}
        insertedId={view.insertedId}
        onSelectNode={onSelectNode}
      />

      {mode === 'inorder' ? (
        <>
          <div className="frontier-row" aria-label="调用栈">
            <span className="k">调用栈</span>
            {view.stack.length === 0 ? (
              <span className="chip is-quiet">空</span>
            ) : view.stack.map((val, idx) => (
              <span
                key={val + ':' + idx}
                className={'chip' + (idx === view.stack.length - 1 ? ' is-next' : '')}
              >
                {val}
              </span>
            ))}
          </div>
          <div className="frontier-row" aria-label="中序输出">
            <span className="k">有序输出</span>
            {view.output.length === 0 ? (
              <span className="chip is-quiet">等待输出</span>
            ) : view.output.map((val, idx) => (
              <span
                key={val + ':' + idx}
                className={'chip' + (idx === view.output.length - 1 ? ' is-next' : '')}
              >
                {val}
              </span>
            ))}
          </div>
        </>
      ) : (
        <div className="frontier-row" aria-label="比较路径">
          <span className="k">比较路径</span>
          {view.pathIds.length === 0 ? (
            <span className="chip is-quiet">尚未开始</span>
          ) : view.pathIds.map((id, idx) => (
            <span
              key={id + ':' + idx}
              className={'chip' + (idx === view.pathIds.length - 1 ? ' is-next' : '')}
            >
              {id}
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
      <CodeBlock code={code} line={play.frame ? play.frame.line : -1}/>
      <Trace
        frames={frames}
        index={play.index}
        describe={describeBst}
        picture={frame => (
          <p className="value-line">
            {frame.mode === 'inorder' ? (
              <>
                <span className="is-hot">输出 [{frame.output.join(', ')}]</span>
                <span>栈 [{frame.stack.join(', ')}]</span>
              </>
            ) : (
              <span className="is-hot">路径 {frame.pathIds.join(' → ') || '—'}</span>
            )}
          </p>
        )}
      />
    </Study>
  )
}
