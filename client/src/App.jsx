import { useMemo, useState } from "react";
import { ControlPanel } from "./components/ControlPanel.jsx";
import { DistributionBars } from "./components/DistributionBars.jsx";
import { Insights } from "./components/Insights.jsx";
import { MetricCard } from "./components/MetricCard.jsx";
import { TreeView } from "./components/TreeView.jsx";
import { useSimulation } from "./hooks/useSimulation.js";

const initialConfig = {
  keyCount: 21,
  queryCount: 1400,
  distribution: "zipf",
  oracleMode: "perfect",
  oracleNoise: 0.16,
  skew: 1.15,
  seed: 7
};

export default function App() {
  const [config, setConfig] = useState(initialConfig);
  const stableConfig = useMemo(() => config, [config]);
  const { loading, error, data } = useSimulation(stableConfig);

  const improvement =
    data && data.random.averageCost > 0
      ? (((data.random.averageCost - data.learned.averageCost) / data.random.averageCost) * 100).toFixed(1)
      : "0.0";

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Paper Implementation</p>
          <h1>Learning-Augmented Binary Search Trees</h1>
          <p className="hero-summary">
            A React + Express lab for the ICML 2022 paper. This implementation uses predicted access
            frequencies as treap priorities and compares the result against a classical random treap.
          </p>
        </div>
        <div className="hero-note">
          <p>Core paper idea</p>
          <strong>Treap priority = oracle-predicted frequency or rank</strong>
          <span>
            Better predictions should move hot keys toward the root and reduce average search cost.
          </span>
        </div>
      </section>

      <ControlPanel config={config} onChange={setConfig} />

      {loading && <section className="panel status">Running simulation...</section>}
      {error && <section className="panel status error">{error}</section>}

      {data && (
        <>
          <section className="metrics-grid">
            <MetricCard
              title="Learned avg cost"
              value={data.learned.averageCost}
              hint={`p95 ${data.learned.p95}, worst ${data.learned.worst}`}
              tone="learned"
            />
            <MetricCard
              title="Random avg cost"
              value={data.random.averageCost}
              hint={`p95 ${data.random.p95}, worst ${data.random.worst}`}
              tone="random"
            />
            <MetricCard
              title="Improvement"
              value={`${improvement}%`}
              hint="Average comparison reduction"
              tone={Number(improvement) >= 0 ? "learned" : "random"}
            />
            <MetricCard
              title="Range query support"
              value={data.learned.rangeResult.length}
              hint="Keys returned in the demo range"
            />
          </section>

          <section className="stack-layout">
            <DistributionBars
              title="True workload"
              values={data.trueDistribution}
              accent="linear-gradient(180deg, #ff8a4c 0%, #f24e1e 100%)"
            />
            <DistributionBars
              title="Oracle prediction"
              values={data.predictedDistribution}
              accent="linear-gradient(180deg, #66c7f4 0%, #1a7fd6 100%)"
            />
          </section>

          <section className="stack-layout">
            <TreeView title="Learned treap" node={data.learned.tree} tone="learned" />
            <TreeView title="Random treap" node={data.random.tree} tone="random" />
          </section>

          <Insights data={data} />
        </>
      )}
    </main>
  );
}
