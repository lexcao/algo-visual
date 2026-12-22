export const BST_SEARCH_CODE = `function search(root, target) {
  let node = root
  while (node !== null) {
    if (target === node.val) return node
    if (target < node.val) node = node.left
    else node = node.right
  }
  return null
}
`

export const BST_INSERT_CODE = `function insert(root, val) {
  if (!root) return new Node(val)
  let node = root
  while (true) {
    if (val === node.val) return root
    if (val < node.val) {
      if (!node.left) { node.left = new Node(val); return root }
      node = node.left
    } else {
      if (!node.right) { node.right = new Node(val); return root }
      node = node.right
    }
  }
}
`

export const BST_INORDER_CODE = `function inorder(node, out = []) {
  if (!node) return out
  inorder(node.left, out)
  out.push(node.val)
  inorder(node.right, out)
  return out
}
`

export const BST_PRESETS = [
  {
    id: 'balanced',
    labelZh: '平衡树',
    labelEn: 'Balanced',
    values: [50, 30, 70, 20, 40, 60, 80],
    defaultSearch: 40,
    defaultInsert: 65
  },
  {
    id: 'asymmetric',
    labelZh: '不对称树',
    labelEn: 'Asymmetric',
    values: [45, 22, 68, 12, 35, 58, 82, 28, 40],
    defaultSearch: 28,
    defaultInsert: 50
  },
  {
    id: 'skewed',
    labelZh: '偏斜树',
    labelEn: 'Skewed',
    values: [15, 28, 42, 56, 70],
    defaultSearch: 56,
    defaultInsert: 35
  }
]

export function randomBstValues (seedFn = Math.random) {
  const pool = []
  for (let v = 10; v <= 90; v += 5) pool.push(v)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(seedFn() * (i + 1))
    const tmp = pool[i]
    pool[i] = pool[j]
    pool[j] = tmp
  }
  const picked = pool.slice(0, 7)
  // Pick median-ish value first so random tree isn't overly deep
  const sorted = picked.slice().sort((a, b) => a - b)
  const root = sorted[3]
  return [root, ...picked.filter(v => v !== root)]
}

export function buildBst (values) {
  let root = null
  const seen = new Set()
  for (let i = 0; i < values.length; i++) {
    const val = values[i]
    if (seen.has(val)) continue
    seen.add(val)
    const node = { id: String(val), val, left: null, right: null }
    if (!root) {
      root = node
      continue
    }
    let cur = root
    while (true) {
      if (val < cur.val) {
        if (!cur.left) {
          cur.left = node
          break
        }
        cur = cur.left
      } else {
        if (!cur.right) {
          cur.right = node
          break
        }
        cur = cur.right
      }
    }
  }
  return root
}

export function layoutBst (root) {
  if (!root) return { nodes: [], edges: [], height: 0, width: 560, viewHeight: 220 }
  const ordered = []
  let maxDepth = 0

  function walk (node, depth) {
    if (!node) return
    if (depth > maxDepth) maxDepth = depth
    walk(node.left, depth + 1)
    ordered.push({ node, depth })
    walk(node.right, depth + 1)
  }
  walk(root, 0)

  const count = ordered.length
  const viewWidth = 600
  const padX = 48
  const padY = 40
  const levelGap = maxDepth >= 4 ? 58 : 70
  const viewHeight = Math.max(200, padY * 2 + maxDepth * levelGap)

  const posMap = new Map()
  const nodes = ordered.map((item, idx) => {
    const x = count === 1
      ? viewWidth / 2
      : padX + (idx / (count - 1)) * (viewWidth - padX * 2)
    const y = padY + item.depth * levelGap
    const entry = {
      id: item.node.id,
      val: item.node.val,
      depth: item.depth,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10
    }
    posMap.set(item.node.id, entry)
    return entry
  })

  const edges = []
  function collectEdges (node) {
    if (!node) return
    const from = posMap.get(node.id)
    if (node.left) {
      const to = posMap.get(node.left.id)
      edges.push({ fromId: node.id, toId: node.left.id, x1: from.x, y1: from.y, x2: to.x, y2: to.y, side: 'left' })
      collectEdges(node.left)
    }
    if (node.right) {
      const to = posMap.get(node.right.id)
      edges.push({ fromId: node.id, toId: node.right.id, x1: from.x, y1: from.y, x2: to.x, y2: to.y, side: 'right' })
      collectEdges(node.right)
    }
  }
  collectEdges(root)

  return {
    nodes,
    edges,
    height: maxDepth + 1,
    width: viewWidth,
    viewHeight
  }
}

export function bstInitial (values, mode, target) {
  const layout = layoutBst(buildBst(values))
  return {
    mode,
    phase: 'idle',
    line: 1,
    target,
    layout,
    currentId: null,
    visitedIds: [],
    pathIds: [],
    foundId: null,
    insertedId: null,
    stack: [],
    output: [],
    branch: null,
    nodeVal: null
  }
}

export function bstSearchSteps (values, target) {
  const root = buildBst(values)
  const layout = layoutBst(root)
  const frames = []
  const pathIds = []
  const visitedIds = []

  function snap (patch) {
    frames.push({
      mode: 'search',
      target,
      layout,
      currentId: null,
      visitedIds: visitedIds.slice(),
      pathIds: pathIds.slice(),
      foundId: null,
      insertedId: null,
      stack: [],
      output: [],
      branch: null,
      nodeVal: null,
      ...patch
    })
  }

  let cur = root
  while (cur) {
    pathIds.push(cur.id)
    visitedIds.push(cur.id)
    if (target === cur.val) {
      snap({
        phase: 'found',
        line: 4,
        currentId: cur.id,
        foundId: cur.id,
        nodeVal: cur.val
      })
      return frames
    }
    if (target < cur.val) {
      snap({
        phase: 'go-left',
        line: 5,
        currentId: cur.id,
        nodeVal: cur.val,
        branch: 'left'
      })
      cur = cur.left
    } else {
      snap({
        phase: 'go-right',
        line: 6,
        currentId: cur.id,
        nodeVal: cur.val,
        branch: 'right'
      })
      cur = cur.right
    }
  }

  snap({
    phase: 'missing',
    line: 8
  })
  return frames
}

export function bstInsertSteps (values, val) {
  const baseRoot = buildBst(values)
  const baseLayout = layoutBst(baseRoot)
  const frames = []
  const pathIds = []
  const visitedIds = []

  function snap (patch) {
    frames.push({
      mode: 'insert',
      target: val,
      layout: baseLayout,
      currentId: null,
      visitedIds: visitedIds.slice(),
      pathIds: pathIds.slice(),
      foundId: null,
      insertedId: null,
      stack: [],
      output: [],
      branch: null,
      nodeVal: null,
      ...patch
    })
  }

  if (!baseRoot) {
    const nextLayout = layoutBst(buildBst([val]))
    snap({
      phase: 'inserted',
      line: 2,
      layout: nextLayout,
      currentId: String(val),
      insertedId: String(val),
      pathIds: [String(val)],
      visitedIds: [String(val)],
      nodeVal: val
    })
    return frames
  }

  let cur = baseRoot
  while (cur) {
    pathIds.push(cur.id)
    visitedIds.push(cur.id)
    if (val === cur.val) {
      snap({
        phase: 'duplicate',
        line: 5,
        currentId: cur.id,
        foundId: cur.id,
        nodeVal: cur.val
      })
      return frames
    }
    if (val < cur.val) {
      if (!cur.left) {
        snap({
          phase: 'attach-left',
          line: 7,
          currentId: cur.id,
          nodeVal: cur.val,
          branch: 'left'
        })
        const nextValues = values.concat([val])
        const nextLayout = layoutBst(buildBst(nextValues))
        pathIds.push(String(val))
        visitedIds.push(String(val))
        snap({
          phase: 'inserted',
          line: 7,
          layout: nextLayout,
          currentId: String(val),
          insertedId: String(val),
          nodeVal: val,
          parentVal: cur.val,
          branch: 'left'
        })
        return frames
      }
      snap({
        phase: 'go-left',
        line: 8,
        currentId: cur.id,
        nodeVal: cur.val,
        branch: 'left'
      })
      cur = cur.left
    } else {
      if (!cur.right) {
        snap({
          phase: 'attach-right',
          line: 10,
          currentId: cur.id,
          nodeVal: cur.val,
          branch: 'right'
        })
        const nextValues = values.concat([val])
        const nextLayout = layoutBst(buildBst(nextValues))
        pathIds.push(String(val))
        visitedIds.push(String(val))
        snap({
          phase: 'inserted',
          line: 10,
          layout: nextLayout,
          currentId: String(val),
          insertedId: String(val),
          nodeVal: val,
          parentVal: cur.val,
          branch: 'right'
        })
        return frames
      }
      snap({
        phase: 'go-right',
        line: 11,
        currentId: cur.id,
        nodeVal: cur.val,
        branch: 'right'
      })
      cur = cur.right
    }
  }
  return frames
}

export function bstInorderSteps (values) {
  const root = buildBst(values)
  const layout = layoutBst(root)
  const frames = []
  const stack = []
  const output = []
  const visitedIds = []

  function snap (patch) {
    frames.push({
      mode: 'inorder',
      target: null,
      layout,
      currentId: null,
      visitedIds: visitedIds.slice(),
      pathIds: stack.map(item => item.id),
      foundId: null,
      insertedId: null,
      stack: stack.map(item => item.val),
      output: output.slice(),
      branch: null,
      nodeVal: null,
      ...patch
    })
  }

  function walk (node) {
    if (!node) return
    stack.push({ id: node.id, val: node.val })
    snap({
      phase: 'descend',
      line: 3,
      currentId: node.id,
      nodeVal: node.val
    })
    walk(node.left)
    visitedIds.push(node.id)
    output.push(node.val)
    snap({
      phase: 'emit',
      line: 4,
      currentId: node.id,
      nodeVal: node.val
    })
    if (node.right) {
      snap({
        phase: 'right',
        line: 5,
        currentId: node.id,
        nodeVal: node.val
      })
    }
    walk(node.right)
    stack.pop()
  }

  walk(root)
  snap({
    phase: 'done',
    line: 6
  })
  return frames
}

export function describeBst (frame) {
  if (!frame || frame.phase === 'idle') {
    if (frame && frame.mode === 'insert') {
      return {
        zh: `准备插入 ${frame.target}。从根节点出发，小往左、大往右，直到找到空位。`,
        en: `Ready to insert ${frame.target}. Start at the root, go left if smaller or right if larger until an empty slot.`
      }
    }
    if (frame && frame.mode === 'inorder') {
      return {
        zh: '准备中序遍历（左 → 根 → 右）。二叉搜索树的中序结果一定是严格升序序列。',
        en: 'Ready for inorder traversal (left → node → right). Inorder traversal of a BST always yields ascending order.'
      }
    }
    return {
      zh: `准备查找目标 ${frame ? frame.target : ''}。点树上任意节点可切换目标，按播放或单步推进。`,
      en: `Ready to search for ${frame ? frame.target : ''}. Click any tree node to switch target, then play or step.`
    }
  }

  if (frame.mode === 'search') {
    if (frame.phase === 'found') {
      return {
        zh: `命中节点 ${frame.nodeVal}！共比较 ${frame.pathIds.length} 次找到目标。`,
        en: `Found ${frame.nodeVal} after ${frame.pathIds.length} comparisons!`
      }
    }
    if (frame.phase === 'go-left') {
      return {
        zh: `目标 ${frame.target} < 当前节点 ${frame.nodeVal}，转向左子树。`,
        en: `Target ${frame.target} < node ${frame.nodeVal}; descend into the left subtree.`
      }
    }
    if (frame.phase === 'go-right') {
      return {
        zh: `目标 ${frame.target} > 当前节点 ${frame.nodeVal}，转向右子树。`,
        en: `Target ${frame.target} > node ${frame.nodeVal}; descend into the right subtree.`
      }
    }
    return {
      zh: `走到空指针，树中不存在目标 ${frame.target}。`,
      en: `Reached null; target ${frame.target} is not in the tree.`
    }
  }

  if (frame.mode === 'insert') {
    if (frame.phase === 'duplicate') {
      return {
        zh: `值 ${frame.nodeVal} 已存在于树中，二叉搜索树不重复插入。`,
        en: `Value ${frame.nodeVal} already exists in the BST; skip duplicate insertion.`
      }
    }
    if (frame.phase === 'go-left') {
      return {
        zh: `待插值 ${frame.target} < ${frame.nodeVal}，沿左子树继续寻找空位。`,
        en: `Value ${frame.target} < ${frame.nodeVal}; move left to find an empty slot.`
      }
    }
    if (frame.phase === 'go-right') {
      return {
        zh: `待插值 ${frame.target} > ${frame.nodeVal}，沿右子树继续寻找空位。`,
        en: `Value ${frame.target} > ${frame.nodeVal}; move right to find an empty slot.`
      }
    }
    if (frame.phase === 'attach-left') {
      return {
        zh: `${frame.target} < ${frame.nodeVal} 且左子为空，准备挂接为左子节点。`,
        en: `${frame.target} < ${frame.nodeVal} and left child is empty; attach as left child.`
      }
    }
    if (frame.phase === 'attach-right') {
      return {
        zh: `${frame.target} > ${frame.nodeVal} 且右子为空，准备挂接为右子节点。`,
        en: `${frame.target} > ${frame.nodeVal} and right child is empty; attach as right child.`
      }
    }
    return {
      zh: `已将 ${frame.nodeVal} 插入树中，保持左小右大性质。`,
      en: `Inserted ${frame.nodeVal} into the BST while preserving the ordering invariant.`
    }
  }

  if (frame.phase === 'descend') {
    return {
      zh: `进入节点 ${frame.nodeVal} 并压入调用栈，先递归遍历其左子树。`,
      en: `Enter node ${frame.nodeVal} (push to call stack) and visit its left subtree first.`
    }
  }
  if (frame.phase === 'emit') {
    return {
      zh: `左子树已走完，输出节点 ${frame.nodeVal}（当前已输出 ${frame.output.length} 个）。`,
      en: `Left subtree done; emit node ${frame.nodeVal} (${frame.output.length} emitted so far).`
    }
  }
  if (frame.phase === 'right') {
    return {
      zh: `节点 ${frame.nodeVal} 已输出，转向遍历其右子树。`,
      en: `Node ${frame.nodeVal} emitted; traverse its right subtree next.`
    }
  }
  return {
    zh: `中序遍历完成，得到有序序列：${frame.output.join(' · ')}。`,
    en: `Inorder traversal complete: ${frame.output.join(' · ')}.`
  }
}
