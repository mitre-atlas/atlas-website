/** Normalize without inventing edges for legacy, ordered-only data. */
export function buildAttackGraph(steps = []) {
  const nodes = steps.map((step, index) => ({ ...step, id: step.step || `step-${index}` }))
  const ids = new Set(nodes.map((node) => node.id))
  const issues = []
  if (ids.size !== nodes.length) issues.push('Duplicate step IDs were found.')
  const hasMetadata = nodes.length > 0 && nodes.every((node) => Array.isArray(node.leadsTo))
  if (!hasMetadata && nodes.length) issues.push('Complete step connection data is not available.')
  const edges = []
  nodes.forEach((node) => {
    const targets = Array.isArray(node.leadsTo) ? node.leadsTo : []
    new Set(targets).forEach((target) => {
      if (!ids.has(target)) issues.push(`Step ${node.id} refers to missing step ${target}.`)
      else edges.push({ id: JSON.stringify([node.id, target]), source: node.id, target })
    })
  })
  const incoming = new Map(nodes.map((node) => [node.id, 0]))
  const outgoing = new Map(nodes.map((node) => [node.id, []]))
  const neighbors = new Map(nodes.map((node) => [node.id, []]))
  edges.forEach(({ source, target }) => {
    incoming.set(target, incoming.get(target) + 1)
    outgoing.get(source).push(target)
    neighbors.get(source).push(target)
    neighbors.get(target).push(source)
  })
  const queue = nodes.filter((node) => incoming.get(node.id) === 0).map((node) => node.id)
  const ranks = new Map(nodes.map((node) => [node.id, 0]))
  for (let i = 0; i < queue.length; i++) {
    const source = queue[i]
    outgoing.get(source).forEach((target) => {
      ranks.set(target, Math.max(ranks.get(target), ranks.get(source) + 1))
      incoming.set(target, incoming.get(target) - 1)
      if (incoming.get(target) === 0) queue.push(target)
    })
  }
  if (queue.length !== nodes.length)
    issues.push('The step connections contain a cycle or ambiguous IDs.')
  const visited = new Set()
  const components = []
  nodes.forEach((node) => {
    if (visited.has(node.id)) return
    const members = new Set([node.id])
    const pending = [node.id]
    visited.add(node.id)
    for (let i = 0; i < pending.length; i++) {
      neighbors.get(pending[i]).forEach((id) => {
        if (visited.has(id)) return
        visited.add(id)
        members.add(id)
        pending.push(id)
      })
    }
    components.push({
      id: node.id,
      nodes: nodes
        .filter((item) => members.has(item.id))
        .map((item) => ({ ...item, rank: ranks.get(item.id) })),
      edges: edges.filter((edge) => members.has(edge.source)),
    })
  })
  return { nodes, edges, components, issues: [...new Set(issues)], valid: issues.length === 0 }
}

/** ELK ports match the center-mounted Vue Flow handles on each card. */
export function createLayoutGraph(component, width, heights, direction) {
  const horizontal = direction === 'LR'
  return {
    id: 'root',
    layoutOptions: {
      'elk.algorithm': 'layered',
      'elk.direction': horizontal ? 'RIGHT' : 'DOWN',
      'elk.edgeRouting': 'ORTHOGONAL',
      'elk.spacing.nodeNode': '40',
      'elk.layered.spacing.nodeNodeBetweenLayers': '76',
      'elk.padding': '[top=28,left=28,bottom=28,right=28]',
    },
    children: component.nodes.map((node) => ({
      id: node.id,
      width,
      height: heights.get(node.id),
      layoutOptions: { 'elk.portConstraints': 'FIXED_POS' },
      ports: [
        {
          id: `${node.id}-in`,
          x: horizontal ? 0 : width / 2,
          y: horizontal ? heights.get(node.id) / 2 : 0,
          width: 0,
          height: 0,
        },
        {
          id: `${node.id}-out`,
          x: horizontal ? width : width / 2,
          y: horizontal ? heights.get(node.id) / 2 : heights.get(node.id),
          width: 0,
          height: 0,
        },
      ],
    })),
    edges: component.edges.map((edge) => ({
      id: edge.id,
      sources: [`${edge.source}-out`],
      targets: [`${edge.target}-in`],
    })),
  }
}

/** Wrap whole dependency columns; never split a parallel column across bands. */
export function wrapGraph(component, positions, sizes, availableWidth, cardWidth) {
  const gap = 76
  const margin = 52
  const columnsPerBand = Math.max(
    1,
    Math.floor((availableWidth - margin * 2 + gap) / (cardWidth + gap))
  )
  const columns = new Map()
  component.nodes.forEach((node) => {
    if (!columns.has(node.rank)) columns.set(node.rank, [])
    columns.get(node.rank).push(node)
  })
  const result = new Map()
  const bands = []
  let top = margin
  const rankCount = Math.max(...columns.keys()) + 1
  for (let start = 0; start < rankCount; start += columnsPerBand) {
    const end = Math.min(rankCount, start + columnsPerBand)
    const detours = component.edges.filter((edge) => {
      const source = component.nodes.find((node) => node.id === edge.source)
      const target = component.nodes.find((node) => node.id === edge.target)
      return (
        source.rank >= start &&
        source.rank < end &&
        (target.rank >= end || target.rank > source.rank + 1)
      )
    })
    let height = 0
    for (let rank = start; rank < end; rank++) {
      let y = top
      const members = [...(columns.get(rank) || [])].sort(
        (a, b) => positions.get(a.id).y - positions.get(b.id).y
      )
      members.forEach((node) => {
        result.set(node.id, {
          x: margin + (rank - start) * (cardWidth + gap),
          y,
          band: bands.length,
        })
        y += sizes.get(node.id) + 36
      })
      height = Math.max(height, y - top - 36)
    }
    bands.push({ top, bottom: top + height, columns: end - start, detours })
    top += height + Math.max(100, detours.length * 14 + 64)
  }
  const width = margin * 2 + Math.min(columnsPerBand, rankCount) * (cardWidth + gap) - gap
  const routes = new Map()
  component.edges.forEach((edge, index) => {
    const source = result.get(edge.source)
    const target = result.get(edge.target)
    const start = { x: source.x + cardWidth, y: source.y + sizes.get(edge.source) / 2 }
    const end = { x: target.x, y: target.y + sizes.get(edge.target) / 2 }
    const lane = 12 + (index % 8) * 4
    if (source.band === target.band && target.x - start.x < gap + 1) {
      const x = start.x + gap / 2 + ((index % 3) - 1) * 8
      routes.set(edge.id, [start, { x, y: start.y }, { x, y: end.y }, end])
    } else {
      // A dedicated gutter carries long and cross-band edges clear of card interiors.
      const band = bands[source.band]
      const y = band.bottom + 30 + band.detours.findIndex((item) => item.id === edge.id) * 14
      const exitX = start.x + lane
      const entryX = end.x - lane
      if (source.band === target.band) {
        routes.set(edge.id, [
          start,
          { x: exitX, y: start.y },
          { x: exitX, y },
          { x: entryX, y },
          { x: entryX, y: end.y },
          end,
        ])
      } else {
        const gutterX = 8 + (index % 8) * 4
        const approachY = bands[target.band].top - 24 - (index % 4) * 6
        routes.set(edge.id, [
          start,
          { x: exitX, y: start.y },
          { x: exitX, y },
          { x: gutterX, y },
          { x: gutterX, y: approachY },
          { x: entryX, y: approachY },
          { x: entryX, y: end.y },
          end,
        ])
      }
    }
  })
  return { positions: result, routes, width, height: top }
}

export function roundedPath(points, radius = 10) {
  if (!points?.length) return ''
  let path = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length - 1; i++) {
    const previous = points[i - 1]
    const current = points[i]
    const next = points[i + 1]
    const before = Math.hypot(current.x - previous.x, current.y - previous.y)
    const after = Math.hypot(next.x - current.x, next.y - current.y)
    if (!before || !after) continue
    const r = Math.min(radius, before / 2, after / 2)
    const a = {
      x: current.x + ((previous.x - current.x) * r) / before,
      y: current.y + ((previous.y - current.y) * r) / before,
    }
    const b = {
      x: current.x + ((next.x - current.x) * r) / after,
      y: current.y + ((next.y - current.y) * r) / after,
    }
    path += ` L ${a.x} ${a.y} Q ${current.x} ${current.y} ${b.x} ${b.y}`
  }
  const last = points[points.length - 1]
  return `${path} L ${last.x} ${last.y}`
}
