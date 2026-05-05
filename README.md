# Learning-Augmented BST Lab

Interactive implementation of *Learning-Augmented Binary Search Trees* (Lin, Luo, Woodruff, ICML 2022) using:

- React + Vite for the website
- Node + Express for the API
- A shared treap simulation engine used by both sides

## What this app implements

The paper's core practical idea is a **learning-augmented treap**:

- a standard treap keeps BST ordering by key
- it also keeps a heap ordering by node priority
- instead of random priorities, this app assigns priorities from a predicted access-frequency oracle

That lets the tree move "hot" keys closer to the root when the oracle is helpful, while still supporting treap-style operations and range queries.

## Features

- Compare a learned treap against a classical random treap
- Simulate `Zipfian`, `uniform`, and `hot head / cold tail` workloads
- Switch the oracle between `perfect`, `noisy`, `random`, and `adversarial`
- Visualize true versus predicted access distributions
- Inspect both resulting trees
- Measure average, median, p95, and worst-case search cost
- Run a sample range query to show tree functionality beyond point lookup

## Run locally

```bash
cd /Users/vijethmd/Documents/Playground/learning-augmented-bst
npm install
npm --prefix server install
npm --prefix client install
npm run dev
```

Then open the Vite URL printed in the terminal, usually `http://localhost:5173`.

## Server API

- `GET /api/health`
- `GET /api/paper`
- `POST /api/simulate`

Example request body:

```json
{
  "keyCount": 21,
  "queryCount": 1400,
  "distribution": "zipf",
  "oracleMode": "perfect",
  "oracleNoise": 0.16,
  "skew": 1.15,
  "seed": 7
}
```

## Notes

- This is a faithful implementation of the paper's main systems idea, not a full reproduction of every theorem or experiment from the paper.
- The oracle in this app is simulated from the true workload plus configurable noise so the effect of prediction quality is easy to explore.
