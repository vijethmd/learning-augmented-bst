export function DistributionBars({ title, values, accent }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <p className="eyebrow">{title}</p>
        <h2>Per-key probability profile</h2>
      </div>
      <div className="bars">
        {values.map((value, index) => (
          <div key={`${title}-${index + 1}`} className="bar-column">
            <div
              className="bar-fill"
              style={{
                height: `${Math.max(value * 240, 8)}px`,
                background: accent
              }}
            />
            <span>{index + 1}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
