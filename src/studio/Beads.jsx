import React, { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'

function magnitude (values) {
  let min = 0
  let max = 0
  for (let i = 0; i < values.length; i++) {
    if (values[i] < min) min = values[i]
    if (values[i] > max) max = values[i]
  }
  const span = Math.max(max - min, 1)
  return { min, span }
}

const SWAP_SPRING = { type: 'spring', stiffness: 420, damping: 32 }

export default function Beads ({
  values,
  ids,
  hot = [],
  lo = -1,
  hi = -1,
  marks = {},
  dim = false,
  outTone = 'dim'
}) {
  const n = values.length
  const trackRef = useRef(null)
  const [box, setBox] = useState(null)
  const ranged = n > 0 && lo >= 0 && hi >= lo && hi < n
  const scale = magnitude(values)
  const items = values.map((value, index) => ({
    id: ids && ids.length === n ? ids[index] : index,
    index,
    value
  }))

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return undefined

    function measure () {
      if (!ranged) {
        setBox(null)
        return
      }
      const style = window.getComputedStyle(track)
      const gap = parseFloat(style.columnGap || style.gap || '12') || 12
      const trackWidth = track.clientWidth
      const colW = (trackWidth - gap * Math.max(0, n - 1)) / n
      const left = lo * (colW + gap)
      const width = (hi - lo + 1) * colW + (hi - lo) * gap
      const valEl = track.querySelector('.bead-val')
      const top = valEl
        ? valEl.getBoundingClientRect().bottom - track.getBoundingClientRect().top + 8
        : 186
      setBox({
        left: Math.max(0, left),
        width: Math.max(0, width),
        top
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
  }, [ranged, lo, hi, n])

  const hotText = hot.length
    ? `，正在看下标 ${hot.join(' 和 ')}`
    : ''
  const label = `序列 ${values.join(' ')}${hotText}`

  return (
    <figure className="stage-card beads-fig">
      <div
        className="beads-track"
        ref={trackRef}
        style={box ? {
          '--n': n,
          '--span-left': `${box.left}px`,
          '--span-width': `${box.width}px`,
          '--span-top': `${box.top}px`
        } : { '--n': n }}
        role="img"
        aria-label={label}
      >
        {ranged && box ? <div className="span" aria-hidden="true"/> : null}
        {items.map(({ id, index, value }) => {
          const height = value === 0
            ? 8
            : Math.max(16, Math.round(Math.abs(value) / scale.span * 144))
          const isHot = hot.indexOf(index) !== -1
          const out = dim || (ranged && (index < lo || index > hi))
          const mark = marks[index] || []
          const isPivot = mark.indexOf('枢') !== -1
          const className = [
            'bead-bar',
            isPivot ? 'is-pivot' : '',
            !isPivot && isHot ? 'is-hot' : '',
            !isPivot && !isHot && out ? (outTone === 'sorted' ? 'is-sorted' : 'is-out') : ''
          ].filter(Boolean).join(' ')

          return (
            <motion.div
              key={id}
              layout
              transition={SWAP_SPRING}
              className="bead"
              data-index={index}
            >
              <div className="bead-plot">
                <motion.div
                  className={className}
                  animate={{ height }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <div className={out && outTone !== 'sorted' ? 'bead-val is-out' : 'bead-val'} data-index={index}>{value}</div>
              <div className="marks">
                {mark.map(item => (
                  <span key={item} className={item === '枢' ? 'mark mark-pivot' : 'mark'}>{item}</span>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>
    </figure>
  )
}
