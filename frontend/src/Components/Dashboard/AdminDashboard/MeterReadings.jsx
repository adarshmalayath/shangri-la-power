import { useMemo } from 'react';
import { getAllMeterReadings } from '../../../api/adminApi';
import useApi from '../../../hooks/useApi';
import { date, kwh, newestFirst , customerCell } from '../../../utils/format';
import SearchableList from './SearchableList';

// Expects GET /api/admin/meter-readings → [MeterReadingResponse + customerName, customerEmail]
const searchText = (r) => `${customerCell(r)} ${date(r.readingDate)}`;

export default function MeterReadings() {
  const { data, loading, error } = useApi(getAllMeterReadings, []);
  const rows = useMemo(() => [...data].sort(newestFirst('readingDate')), [data]);

  return (
    <SearchableList
      title="All meter readings" placeholder="Search readings" rows={rows} loading={loading} error={error}
      searchText={searchText} empty="No meter readings yet."
      columns={[
        { key: 'customer', label: 'Customer', render: customerCell },
        { key: 'readingDate', label: 'Date', render: (r) => date(r.readingDate) },
        { key: 'day', label: 'Day', num: true, render: (r) => kwh(r.daytimeReading) },
        { key: 'night', label: 'Night', num: true, render: (r) => kwh(r.nighttimeReading) },
        { key: 'gas', label: 'Gas', num: true, render: (r) => kwh(r.gasReading) },
      ]}
    />
  );
}
