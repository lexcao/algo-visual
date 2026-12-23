import React from 'react'
import './merge-board.css'

export default function MergeBoard ({ frame }) {
  const { values, segments, lo, hi, depth, phase } = frame
  const levels = Math.max(0, ...segments.map(segment => segment.depth))
  return (
    <figure className="merge-board" aria-label={`当前序列 ${values.join(' ')}`}>
      <figcaption>当前数组{(phase === 'compare' || phase === 'write') && <span className="merge-array-note">合并中：正在把左右两段写回（{lo}–{hi}）</span>}</figcaption>
      <div className="merge-values" style={{ '--count': values.length }}>
        {values.map((value, index) => <div className={frame.target === index ? 'merge-cell is-write' : 'merge-cell'} key={index}><span>{value}</span><small>{index}</small></div>)}
      </div>
      <p className="merge-label">拆分与合并</p>
      {Array.from({ length: levels + 1 }, (_, level) => (
        <div className="merge-level" style={{ '--count': values.length }} key={level}>
          {segments.filter(segment => segment.depth === level).map(segment => {
            const active = segment.lo === lo && segment.hi === hi && level === depth && phase !== 'idle' && phase !== 'done'
            return <div key={`${segment.lo}-${segment.hi}`} className={`merge-segment${active ? ' is-active' : ''}${segment.sorted ? ' is-sorted' : ''}`} style={{ gridColumn: `${segment.lo + 1} / ${segment.hi + 2}` }}>
              <span className="merge-segment-values">{segment.values.map((value, index) => <span key={index}>{value}</span>)}</span>
              <small className="merge-segment-range">{segment.lo}–{segment.hi}</small>
            </div>
          })}
        </div>
      ))}
      {frame.left && <div className="merge-sources">
        {[['左段', frame.left, frame.i], ['右段', frame.right, frame.j]].map(([label, items, cursor]) => <div key={label}><span>{label}</span><div className="merge-source-values">{items.map((value, index) => <span key={index} className={phase === 'compare' && index === cursor ? 'is-current' : index < cursor ? 'is-used' : ''}>{value}</span>)}</div></div>)}
        <p>{phase === 'compare' ? `写入位置：${frame.k}` : `已写入位置：${frame.target}`}</p>
      </div>}
    </figure>
  )
}
