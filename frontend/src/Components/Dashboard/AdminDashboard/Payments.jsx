import { useMemo } from 'react';
import { getAllPayments } from '../../../api/adminApi';
import useApi from '../../../hooks/useApi';
import StatusBadge, { PaymentTypeBadge } from '../../Common/StatusBadge';
import { date, money, newestFirst , customerCell } from '../../../utils/format';
import SearchableList from './SearchableList';

// Expects GET /api/admin/payments → [PaymentResponse + customerName, customerEmail]
const reference = (p) => (p.voucherCode ? `ESSV ${p.voucherCode}` : p.billId ? `Bill #${p.billId}` : '–');
const searchText = (p) => `${customerCell(p)} ${reference(p)} ${p.paymentType}`;

export default function Payments() {
  const { data, loading, error } = useApi(getAllPayments, []);
  const rows = useMemo(() => [...data].sort(newestFirst('createdAt')), [data]);

  return (
    <SearchableList
      title="Payments & top-ups" placeholder="Search payments" rows={rows} loading={loading} error={error}
      searchText={searchText} empty="No payments yet."
      columns={[
        { key: 'customer', label: 'Customer', render: customerCell },
        { key: 'createdAt', label: 'Date', render: (p) => date(p.createdAt) },
        { key: 'type', label: 'Type', render: (p) => <PaymentTypeBadge type={p.paymentType} /> },
        { key: 'ref', label: 'Reference', render: reference },
        { key: 'amount', label: 'Amount', num: true, render: (p) => money(p.amount) },
        { key: 'status', label: 'Status', render: (p) => <StatusBadge status={p.status} /> },
      ]}
    />
  );
}
