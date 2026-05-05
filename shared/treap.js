import { createSeededRandom } from "./random.js";

class TreapNode {
  constructor(key, priority, metadata) {
    this.key = key;
    this.priority = priority;
    this.metadata = metadata;
    this.left = null;
    this.right = null;
  }
}

function rotateRight(root) {
  const next = root.left;
  root.left = next.right;
  next.right = root;
  return next;
}

function rotateLeft(root) {
  const next = root.right;
  root.right = next.left;
  next.left = root;
  return next;
}

function insertNode(root, node) {
  if (!root) {
    return node;
  }

  if (node.key < root.key) {
    root.left = insertNode(root.left, node);
    if (root.left.priority > root.priority) {
      return rotateRight(root);
    }
    return root;
  }

  root.right = insertNode(root.right, node);
  if (root.right.priority > root.priority) {
    return rotateLeft(root);
  }
  return root;
}

function accessCost(root, key) {
  let comparisons = 0;
  let current = root;

  while (current) {
    comparisons += 1;
    if (key === current.key) {
      return comparisons;
    }
    current = key < current.key ? current.left : current.right;
  }

  return comparisons;
}

function rangeQuery(root, min, max, visit = []) {
  if (!root) {
    return visit;
  }

  if (root.key > min) {
    rangeQuery(root.left, min, max, visit);
  }

  if (root.key >= min && root.key <= max) {
    visit.push(root.key);
  }

  if (root.key < max) {
    rangeQuery(root.right, min, max, visit);
  }

  return visit;
}

function serialize(root, maxNodes = 63) {
  let count = 0;

  function walk(node, depth = 0) {
    if (!node || count >= maxNodes) {
      return null;
    }

    count += 1;
    return {
      key: node.key,
      priority: Number(node.priority.toFixed(4)),
      predictedRank: node.metadata.predictedRank,
      trueRank: node.metadata.trueRank,
      depth,
      left: walk(node.left, depth + 1),
      right: walk(node.right, depth + 1)
    };
  }

  return walk(root);
}

function collectDepths(root, map = new Map(), depth = 0) {
  if (!root) {
    return map;
  }
  map.set(root.key, depth);
  collectDepths(root.left, map, depth + 1);
  collectDepths(root.right, map, depth + 1);
  return map;
}

export function buildTreap({
  keyCount,
  priorityMode,
  trueDistribution,
  predictedDistribution,
  seed
}) {
  const random = createSeededRandom(seed + (priorityMode === "learned" ? 201 : 503));
  const keys = Array.from({ length: keyCount }, (_, index) => index + 1);

  const predictedRanks = [...keys].sort(
    (a, b) => predictedDistribution[b - 1] - predictedDistribution[a - 1]
  );
  const trueRanks = [...keys].sort((a, b) => trueDistribution[b - 1] - trueDistribution[a - 1]);

  const predictedRankMap = new Map(predictedRanks.map((key, index) => [key, index + 1]));
  const trueRankMap = new Map(trueRanks.map((key, index) => [key, index + 1]));

  let root = null;

  for (const key of keys) {
    const priority =
      priorityMode === "learned"
        ? predictedDistribution[key - 1] + random() * 1e-6
        : random();

    root = insertNode(
      root,
      new TreapNode(key, priority, {
        predictedRank: predictedRankMap.get(key),
        trueRank: trueRankMap.get(key)
      })
    );
  }

  return {
    root,
    serialize: () => serialize(root),
    depthMap: collectDepths(root),
    access: (key) => accessCost(root, key),
    rangeQuery: (min, max) => rangeQuery(root, min, max)
  };
}

export function evaluateTreaps({
  keyCount,
  accesses,
  trueDistribution,
  predictedDistribution,
  seed,
  rangeBounds
}) {
  const learned = buildTreap({
    keyCount,
    priorityMode: "learned",
    trueDistribution,
    predictedDistribution,
    seed
  });

  const random = buildTreap({
    keyCount,
    priorityMode: "random",
    trueDistribution,
    predictedDistribution,
    seed
  });

  const learnedCosts = accesses.map((key) => learned.access(key));
  const randomCosts = accesses.map((key) => random.access(key));
  const learnedRange = learned.rangeQuery(rangeBounds.min, rangeBounds.max);
  const randomRange = random.rangeQuery(rangeBounds.min, rangeBounds.max);

  const summarize = (costs) => {
    const sorted = [...costs].sort((a, b) => a - b);
    const average = costs.reduce((sum, value) => sum + value, 0) / costs.length;

    return {
      averageCost: Number(average.toFixed(2)),
      p50: sorted[Math.floor(sorted.length * 0.5)],
      p95: sorted[Math.floor(sorted.length * 0.95)],
      worst: sorted.at(-1)
    };
  };

  return {
    learned: {
      ...summarize(learnedCosts),
      depths: Array.from(learned.depthMap.entries()).map(([key, depth]) => ({ key, depth })),
      tree: learned.serialize(),
      rangeResult: learnedRange
    },
    random: {
      ...summarize(randomCosts),
      depths: Array.from(random.depthMap.entries()).map(([key, depth]) => ({ key, depth })),
      tree: random.serialize(),
      rangeResult: randomRange
    }
  };
}
