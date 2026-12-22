import React, { useLayoutEffect, useRef, useState } from 'react'

const MARKS = { low: '低', mid: '中', high: '高' }

export default function NumsRow ({ nums, l, h, m, t, running, readonly, onSelect }) {
  const n = nums.length
  const ranged = n > 0 && l >= 0 && h >= l && h < n
  const trackRef = useRef(null)
  const [box, setBox] = useState(null)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return undefined

    function measure () {
      if (!ranged) {
        setBox(null)
        return
      }
      const tiles = track.querySelectorAll('.cell-wrap')
      const aEl = tiles[l]
      const bEl = tiles[h]
      if (!aEl || !bEl) return
      const host = track.getBoundingClientRect()
      const a = aEl.getBoundingClientRect()
      const b = bEl.getBoundingClientRect()
      const cell = aEl.querySelector('.cell')
      const cellBox = cell ? cell.getBoundingClientRect() : a
      setBox({
        left: a.left - host.left,
        width: Math.max(0, b.right - a.left),
        top: cellBox.bottom - host.top + 8,
        bandHeight: cellBox.height + 10
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [ranged, l, h, n, nums])

  return (
    <div className={readonly ? 'row row-readonly' : 'stage-card row'}>
      <div className="row-scroll">
        <div
          className="track"
          ref={trackRef}
          style={box ? {
            '--n': n,
            '--span-left': `${box.left}px`,
            '--span-width': `${box.width}px`,
            '--span-top': `${box.top}px`,
            '--band-h': `${box.bandHeight}px`
          } : { '--n': n }}
          role={readonly ? undefined : 'group'}
          aria-label={readonly ? undefined : '数组，点击一个数把它设为目标'}
          aria-hidden={readonly ? true : undefined}
        >
          {ranged && box && <div className="range-band" aria-hidden="true"/>}
          {ranged && box && <div className="span" aria-hidden="true"/>}
          {nums.map((value, index) => {
            const out = ranged && (index < l || index > h)
            const isMid = m >= 0 && index === m && (!ranged || (m >= l && m <= h))
            const isLow = ranged && index === l
            const isHigh = ranged && index === h
            const isTarget = t >= 0 && value === t
            const marks = []
            if (isLow) marks.push('low')
            if (isMid) marks.push('mid')
            if (isHigh) marks.push('high')
            const className = [
              'cell',
              'array-cell',
              out ? 'is-out' : '',
              isMid && isTarget ? 'is-found' : isMid ? 'is-mid' : '',
              isTarget && !isMid ? 'is-target' : ''
            ].filter(Boolean).join(' ')

            const label = `下标 ${index}，值 ${value}${out ? '，已排除' : ''}${isMid ? '，中点' : ''}${isTarget ? '，目标' : ''}`

            return (
              <div className="cell-wrap" key={index}>
                <span className="cell-idx" aria-hidden="true">{index}</span>
                {readonly ? (
                  <div className={className}>{value}</div>
                ) : (
                  <button
                    type="button"
                    className={className}
                    disabled={running}
                    aria-pressed={isTarget}
                    aria-label={label}
                    onClick={() => onSelect && onSelect(index)}
                  >
                    {value}
                  </button>
                )}
                <div className="marks">
                  {marks.map(mark => (
                    <span key={mark} className={`mark mark-${mark}`}>{MARKS[mark]}</span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
