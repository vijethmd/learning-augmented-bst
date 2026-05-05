export function MetricCard({ title, value, hint, tone = "neutral" }) {
  return (
    <article className={`metric-card ${tone}`}>
      <p>{title}</p>
      <strong>{value}</strong>
      <span>{hint}</span>
    </article>
  );
}
