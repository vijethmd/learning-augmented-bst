export function Insights({ data }) {
  const delta = (data.random.averageCost - data.learned.averageCost).toFixed(2);
  const outcome =
    Number(delta) > 0
      ? `The learned treap saves about ${delta} comparisons per query on this workload.`
      : `The learned treap is not helping under this oracle setup, which matches the paper's warning about poor predictions.`;

  return (
    <section className="panel insights">
      <div className="panel-heading">
        <p className="eyebrow">Reading the result</p>
        <h2>What this run says</h2>
      </div>
      <p>{outcome}</p>
      <p>
        The learned tree uses predicted frequencies as priorities, so keys the oracle believes are hot
        bubble closer to the root. The random treap keeps the same operations and balance guarantees
        but ignores workload information.
      </p>
      <p>
        Sample access prefix: <code>{data.accessesPreview.join(", ")}</code>
      </p>
      <p>
        Example range query [{data.rangeBounds.min}, {data.rangeBounds.max}] returns{" "}
        <code>{data.learned.rangeResult.join(", ")}</code>.
      </p>
    </section>
  );
}
