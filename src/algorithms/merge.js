export const MERGE_CODE = `\
function mergeSort(a, lo, hi) {
  if (lo >= hi) return
  const mid = Math.floor((lo + hi) / 2)
  mergeSort(a, lo, mid)
  mergeSort(a, mid + 1, hi)
  const left = a.slice(lo, mid + 1)
  const right = a.slice(mid + 1, hi + 1)
  let i = 0, j = 0, k = lo
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) a[k++] = left[i++]
    else a[k++] = right[j++]
  }
  while (i < left.length) a[k++] = left[i++]
  while (j < right.length) a[k++] = right[j++]
}
`

export function mergeInitial (nums) {
  return { values: nums.slice(), phase: 'idle', lo: 0, hi: nums.length - 1, depth: 0, segments: nums.length ? [{ lo: 0, hi: nums.length - 1, depth: 0, sorted: false, values: nums.slice() }] : [], hot: [], line: -1 }
}

export function mergeSteps (input) {
  const values = input.slice()
  const frames = []
  const segments = input.length ? [{ lo: 0, hi: input.length - 1, depth: 0, sorted: false, values: input.slice() }] : []
  function snap (extra) {
    frames.push({ values: values.slice(), segments: segments.map(segment => ({ ...segment, values: segment.values.slice() })), hot: [], ...extra })
  }
  function sort (lo, hi, depth) {
    const segment = segments.find(item => item.lo === lo && item.hi === hi && item.depth === depth)
    if (lo === hi) {
      segment.sorted = true
      snap({ phase: 'base', lo, hi, depth, hot: [lo], line: 2 })
      return
    }
    const mid = Math.floor((lo + hi) / 2)
    segments.push(
      { lo, hi: mid, depth: depth + 1, sorted: false, values: values.slice(lo, mid + 1) },
      { lo: mid + 1, hi, depth: depth + 1, sorted: false, values: values.slice(mid + 1, hi + 1) }
    )
    snap({ phase: 'split', lo, hi, mid, depth, line: 3 })
    sort(lo, mid, depth + 1)
    sort(mid + 1, hi, depth + 1)
    const left = values.slice(lo, mid + 1)
    const right = values.slice(mid + 1, hi + 1)
    let i = 0; let j = 0; let k = lo
    function state () { return { lo, hi, mid, depth, left: left.slice(), right: right.slice(), i, j, k } }
    while (i < left.length && j < right.length) {
      snap({ ...state(), phase: 'compare', line: 10 })
      const source = left[i] <= right[j] ? 'left' : 'right'
      const value = source === 'left' ? left[i++] : right[j++]
      const target = k++
      values[target] = value
      snap({ ...state(), phase: 'write', source, value, target, hot: [target], line: source === 'left' ? 10 : 11 })
    }
    while (i < left.length || j < right.length) {
      const source = i < left.length ? 'left' : 'right'
      const value = source === 'left' ? left[i++] : right[j++]
      const target = k++
      values[target] = value
      snap({ ...state(), phase: 'write', source, value, target, hot: [target], line: source === 'left' ? 13 : 14 })
    }
    segment.sorted = true
    segment.values = values.slice(lo, hi + 1)
    snap({ phase: 'merged', lo, hi, depth, line: 14 })
  }
  if (input.length) {
    sort(0, input.length - 1, 0)
    snap({ phase: 'done', lo: 0, hi: input.length - 1, depth: 0, line: 15 })
  }
  return frames
}

export function describeMerge (frame) {
  if (!frame || frame.phase === 'idle') return { zh: '按播放，把区间拆成两半，再将有序的两段合并。', en: 'Press play to split and merge the ranges.' }
  const { phase, lo, hi, mid, values } = frame
  if (phase === 'split') return { zh: `把下标 ${lo} 到 ${hi} 从 ${mid} 和 ${mid + 1} 之间拆成两段。`, en: `Split ${lo}–${hi} after ${mid}.` }
  if (phase === 'base') return { zh: `下标 ${lo} 只剩 ${values[lo]}，不用再拆分。`, en: `Index ${lo} holds one value.` }
  if (phase === 'compare') return { zh: `比较左段的 ${frame.left[frame.i]} 和右段的 ${frame.right[frame.j]}，较小的先写回。`, en: 'Compare the next values from both halves.' }
  if (phase === 'write') return { zh: `把${frame.source === 'left' ? '左' : '右'}段的 ${frame.value} 写回下标 ${frame.target}。`, en: `Write ${frame.value} at index ${frame.target}.` }
  if (phase === 'merged') return { zh: `下标 ${lo} 到 ${hi} 合并完成，这一段已有序。`, en: `Range ${lo}–${hi} is merged.` }
  return { zh: `排序完成：${values.join(' ')}。`, en: `Sorted: ${values.join(' ')}.` }
}
