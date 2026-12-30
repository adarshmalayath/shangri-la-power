import { useMemo } from 'react';
import { getAllBills } from '../../../api/adminApi';
import useApi from '../../../hooks/useApi';
import StatusBadge from '../../Common/StatusBadge';
import { kwh, money, newestFirst, period, toNumber , customerCell } from '../../../utils/format';
import SearchableList from './SearchableList';

// Expects GET /api/admin/bills → [BillResponse + customerName, customerEmail]
const searchText = (b) => `${customerCell(b)} ${b.status} ${period(b.periodStartDate, b.periodEndDate)}`;

export default function AllBills() {
  const { data, loading, error } = useApi(getAllBills, []);
  const rows = useMemo(() => [...data].sort(newestFirst('periodEndDate')), [data]);

  return (
    <SearchableList
      title="All bills" placeholder="Search bills" rows={rows} loading={loading} error={error}
      searchText={searchText} empty="No bills yet."
      columns={[
        { key: 'customer', label: 'Customer', render: customerCell },
        { key: 'period', label: 'Period', render: (b) => period(b.periodStartDate, b.periodEndDate) },
        { key: 'daysInPeriod', label: 'Days', num: true },
        { key: 'elec', label: 'Electricity', num: true, render: (b) => kwh(toNumber(b.daytimeUsage) + toNumber(b.nighttimeUsage)) },
        { key: 'gas', label: 'Gas', num: true, render: (b) => kwh(b.gasUsage) },
        { key: 'total', label: 'Total', num: true, render: (b) => money(b.totalAmount) },
        { key: 'status', label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
      ]}
    />
  );
}
