function buildLayout(node) {
  let nextColumn = 0;
  const nodes = [];
  const edges = [];
  let maxDepth = 0;

  function walk(current, depth = 0, parentId = null) {
    if (!current) {
      return null;
    }

    const leftId = walk(current.left, depth + 1, current.key);
    const column = nextColumn;
    nextColumn += 1;
    const x = column * 110 + 70;
    const y = depth * 108 + 56;

    nodes.push({
      id: current.key,
      key: current.key,
      predictedRank: current.predictedRank,
      depth: current.depth,
      x,
      y
    });

    if (parentId !== null) {
      edges.push({ from: parentId, to: current.key });
    }

    walk(current.right, depth + 1, current.key);
    maxDepth = Math.max(maxDepth, depth);
    return leftId ?? current.key;
  }

  walk(node);

  const nodeMap = new Map(nodes.map((entry) => [entry.id, entry]));

  return {
    nodes,
    edges: edges.map((edge) => ({
      ...edge,
      fromNode: nodeMap.get(edge.from),
      toNode: nodeMap.get(edge.to)
    })),
    width: Math.max(nodes.length * 110 + 40, 720),
    height: Math.max((maxDepth + 1) * 108 + 72, 200)
  };
}

export function TreeView({ title, node, tone }) {
  if (!node) {
    return null;
  }

  const layout = buildLayout(node);

  return (
    <section className={`panel tree-panel ${tone}`}>
      <div className="panel-heading">
        <p className="eyebrow">{title}</p>
        <h2>Treap structure snapshot</h2>
      </div>
      <div className="tree-scroll">
        <svg
          className="tree-svg"
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          width={layout.width}
          height={layout.height}
          role="img"
          aria-label={`${title} tree`}
        >
          {layout.edges.map(({ from, to, fromNode, toNode }) => (
            <line
              key={`${from}-${to}`}
              className="tree-edge"
              x1={fromNode.x}
              y1={fromNode.y + 28}
              x2={toNode.x}
              y2={toNode.y - 28}
            />
          ))}

          {layout.nodes.map((entry) => (
            <g key={entry.id} transform={`translate(${entry.x}, ${entry.y})`}>
              <rect className="tree-card" x="-40" y="-28" width="80" height="56" rx="16" />
              <text className="tree-key" x="0" y="-6" textAnchor="middle">
                K{entry.key}
              </text>
              <text className="tree-meta" x="0" y="12" textAnchor="middle">
                P{entry.predictedRank} • d{entry.depth}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </section>
  );
}
