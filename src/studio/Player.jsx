import React, { useEffect } from 'react'

const SPEEDS = [
  { id: 'slow', zh: '慢' },
  { id: 'medium', zh: '中' },
  { id: 'fast', zh: '快' }
]

function PlayIcon () {
  return (
    <svg className="btn-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M4 3.2v9.6L12.6 8 4 3.2z" fill="currentColor"/>
    </svg>
  )
}

function PauseIcon () {
  return (
    <svg className="btn-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <rect x="3.5" y="3" width="3.2" height="10" rx="0.8" fill="currentColor"/>
      <rect x="9.3" y="3" width="3.2" height="10" rx="0.8" fill="currentColor"/>
    </svg>
  )
}

function StepIcon () {
  return (
    <svg className="btn-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M3 3.5v9L10.2 8 3 3.5z" fill="currentColor"/>
      <rect x="11.5" y="3.5" width="1.8" height="9" rx="0.6" fill="currentColor"/>
    </svg>
  )
}

function PrevIcon () {
  return (
    <svg className="btn-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M13 3.5v9L5.8 8 13 3.5z" fill="currentColor"/>
      <rect x="2.7" y="3.5" width="1.8" height="9" rx="0.6" fill="currentColor"/>
    </svg>
  )
}

function ResetIcon () {
  return (
    <svg className="btn-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M4.2 5.2A5 5 0 1 1 3.3 9.7" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
      <path d="M2.5 3.4v3.2h3.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )
}

export default function Player ({
  stepCount,
  playing,
  done,
  speed,
  status,
  detail,
  onToggle,
  onStep,
  onPrev,
  canPrev,
  onReset,
  onSpeed
}) {
  useEffect(() => {
    function onKey (event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const tag = event.target && event.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (event.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') {
        event.preventDefault()
        onToggle()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        onStep()
      } else if (event.key === 'ArrowLeft' && onPrev && canPrev) {
        event.preventDefault()
        onPrev()
      } else if (event.key === 'r' || event.key === 'R') {
        event.preventDefault()
        onReset()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onToggle, onStep, onPrev, canPrev, onReset])

  return (
    <div className="player-deck">
      <p className="status" aria-live="polite" aria-atomic="true">
        <span className="zh">{status.zh}</span>
      </p>
      <div className="bar">
        <div className="meta">
          <span className="meta-step">
            <span className="k">步</span>
            <span className="v">{stepCount}</span>
          </span>
          {detail ? <span className="meta-detail">{detail}</span> : null}
        </div>
        <div className="actions">
          <div className="speed" role="group" aria-label="速度">
            {SPEEDS.map(item => (
              <button
                key={item.id}
                type="button"
                aria-pressed={speed === item.id}
                onClick={() => onSpeed(item.id)}
              >
                {item.zh}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-ghost" onClick={onReset} title="重置 (R)">
            <ResetIcon/>
            <span>重置</span>
          </button>
          {onPrev ? (
            <button
              type="button"
              className="btn btn-ghost"
              disabled={!canPrev}
              onClick={onPrev}
              title="上一步 (←)"
            >
              <PrevIcon/>
              <span>上一步</span>
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn-ghost"
            disabled={done && !playing}
            onClick={onStep}
            title="单步 (→)"
          >
            <StepIcon/>
            <span>单步</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={onToggle}>
            {playing ? <PauseIcon/> : <PlayIcon/>}
            <span>{playing ? '暂停' : done ? '重播' : '播放'}</span>
          </button>
        </div>
      </div>
      <p className="keys">
        {onPrev
          ? '键盘：空格 播放或暂停，← 上一步，→ 单步，R 重置'
          : '键盘：空格 播放或暂停，→ 单步，R 重置'}
      </p>
    </div>
  )
}
