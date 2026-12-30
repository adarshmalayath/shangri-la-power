export default function StatCard({ label, value, sub, valueClass = '' }) {
  return (
    <div className="stat-card">
      <p className="stat-label">{label}</p>
      <p className={`stat-value ${valueClass}`} title={String(value)}>{value}</p>
      {sub && <p className="stat-sub">{sub}</p>}
    </div>
  );
}
