const labels = {
  zipf: "Zipfian",
  uniform: "Uniform",
  step: "Hot Head / Cold Tail"
};

export function ControlPanel({ config, onChange }) {
  function update(key, value) {
    onChange((current) => ({
      ...current,
      [key]: value
    }));
  }

  return (
    <section className="panel control-panel">
      <div className="panel-heading">
        <p className="eyebrow">Simulation Controls</p>
        <h2>Shape the oracle and workload</h2>
      </div>

      <div className="control-grid">
        <label>
          <span>Distribution</span>
          <select
            value={config.distribution}
            onChange={(event) => update("distribution", event.target.value)}
          >
            {Object.entries(labels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>Oracle mode</span>
          <select
            value={config.oracleMode}
            onChange={(event) => update("oracleMode", event.target.value)}
          >
            <option value="perfect">Perfect predictor</option>
            <option value="noisy">Noisy predictor</option>
            <option value="random">Random guess</option>
            <option value="adversarial">Reversed ranking</option>
          </select>
        </label>

        <label>
          <span>Keys: {config.keyCount}</span>
          <input
            type="range"
            min="7"
            max="63"
            step="2"
            value={config.keyCount}
            onChange={(event) => update("keyCount", Number(event.target.value))}
          />
        </label>

        <label>
          <span>Queries: {config.queryCount}</span>
          <input
            type="range"
            min="200"
            max="5000"
            step="100"
            value={config.queryCount}
            onChange={(event) => update("queryCount", Number(event.target.value))}
          />
        </label>

        <label>
          <span>Oracle noise: {config.oracleNoise.toFixed(2)}</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={config.oracleNoise}
            onChange={(event) => update("oracleNoise", Number(event.target.value))}
          />
        </label>

        <label>
          <span>Zipf skew: {config.skew.toFixed(2)}</span>
          <input
            type="range"
            min="0.7"
            max="1.8"
            step="0.05"
            value={config.skew}
            onChange={(event) => update("skew", Number(event.target.value))}
            disabled={config.distribution !== "zipf"}
          />
        </label>

        <label>
          <span>Seed</span>
          <input
            type="number"
            min="1"
            max="9999"
            value={config.seed}
            onChange={(event) => update("seed", Number(event.target.value))}
          />
        </label>
      </div>
    </section>
  );
}
