export default function StatCard({ label, value, hint }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
      {hint && <span className="muted stat-hint">{hint}</span>}
    </div>
  );
}
