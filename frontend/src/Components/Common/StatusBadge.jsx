const styles = {
  UNPAID: 'badge-danger',
  PARTIAL: 'badge-warning',
  PAID: 'badge-success',
  SUCCESS: 'badge-success',
  FAILED: 'badge-danger',
  PENDING: 'badge-warning',
};

export default function StatusBadge({ status }) {
  return <span className={`badge ${styles[status] || 'badge-neutral'}`}>{status}</span>;
}

// Bill payment / top-up pill used in payment tables
export function PaymentTypeBadge({ type }) {
  return type === 'CREDIT_TOPUP'
    ? <span className="badge badge-success">Top-up</span>
    : <span className="badge badge-neutral">Bill payment</span>;
}
