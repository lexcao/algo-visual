import React from 'react'

export default function TreeBoard ({
  layout,
  currentId,
  visitedIds,
  pathIds,
  foundId,
  insertedId,
  onSelectNode
}) {
  const visitedSet = new Set(visitedIds || [])
  const pathSet = new Set(pathIds || [])

  function isPathEdge (edge) {
    return pathSet.has(edge.fromId) && pathSet.has(edge.toId)
  }

  return (
    <div className="stage-card tree-board" role="region" aria-label="二叉搜索树画布">
      <svg
        className="tree-svg"
        viewBox={`0 0 ${layout.width} ${layout.viewHeight}`}
        role="img"
        aria-label={`二叉搜索树，共 ${layout.nodes.length} 个节点，树高 ${layout.height}`}
      >
        {layout.edges.map(edge => (
          <line
            key={edge.fromId + '-' + edge.toId}
            x1={edge.x1}
            y1={edge.y1}
            x2={edge.x2}
            y2={edge.y2}
            className={'tree-edge' + (isPathEdge(edge) ? ' is-path' : '')}
          />
        ))}
        {layout.nodes.map(node => {
          const isCurrent = currentId === node.id
          const isFound = foundId === node.id
          const isInserted = insertedId === node.id
          const isSuccess = isFound || isInserted
          const isVisited = visitedSet.has(node.id)
          const onPath = pathSet.has(node.id)
          const nodeClass = [
            'tree-node',
            isSuccess ? 'is-found' : '',
            !isSuccess && isCurrent ? 'is-current' : '',
            !isSuccess && !isCurrent && onPath ? 'is-path' : '',
            !isSuccess && !isCurrent && !onPath && isVisited ? 'is-seen' : ''
          ].filter(Boolean).join(' ')

          return (
            <g
              key={node.id}
              className={nodeClass}
              transform={`translate(${node.x}, ${node.y})`}
              role="button"
              tabIndex={0}
              aria-label={`节点 ${node.val}，点击设为目标值`}
              onClick={() => onSelectNode && onSelectNode(node.val)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault()
                  if (onSelectNode) onSelectNode(node.val)
                }
              }}
            >
              {(isCurrent || isSuccess) ? <circle className="tree-halo" r="28"/> : null}
              <circle className="tree-circle" r="22"/>
              <text dy="0.35em" textAnchor="middle">{node.val}</text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
