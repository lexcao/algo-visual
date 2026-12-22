import React, { useLayoutEffect, useRef, useState } from 'react'

export default function RangeRow ({
  values,
  lo,
  hi,
  hot = [],
  marks = {},
  label
}) {
  const n = values.length
  const ranged = n > 0 && lo >= 0 && hi >= lo && hi < n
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
      const aEl = tiles[lo]
      const bEl = tiles[hi]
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
  }, [ranged, lo, hi, n, values])

  return (
    <div className="stage-card row">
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
          role="img"
          aria-label={label}
        >
          {ranged && box ? <div className="range-band" aria-hidden="true"/> : null}
          {ranged && box ? <div className="span" aria-hidden="true"/> : null}
          {values.map((value, index) => {
            const out = ranged && (index < lo || index > hi)
            const isHot = hot.indexOf(index) !== -1
            const mark = marks[index] || []
            const className = [
              'cell',
              'array-cell',
              out ? 'is-out' : '',
              isHot ? 'is-mid' : ''
            ].filter(Boolean).join(' ')
            return (
              <div className="cell-wrap" key={index}>
                <span className="cell-idx" aria-hidden="true">{index}</span>
                <div className={className}>{value}</div>
                <div className="marks">
                  {mark.map(item => (
                    <span
                      key={item}
                      className={isHot ? 'mark mark-mid' : 'mark'}
                    >
                      {item}
                    </span>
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
