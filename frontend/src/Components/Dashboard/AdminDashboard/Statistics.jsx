import { getStatistics } from '../../../api/adminApi';
import useApi from '../../../hooks/useApi';
import Alert from '../../Common/Alert';
import BarChart from '../../Common/BarChart';
import { COLORS } from '../../../utils/chartColors';
import DataTable from '../../Common/DataTable';
import Loading from '../../Common/Loading';
import StatCard from '../../Common/StatCard';
import { kwh, money, monthLabel, propertyLabel, toNumber } from '../../../utils/format';

/*
  Expects GET /api/admin/statistics →
  {
    customers, meterReadings, bills, unpaidBills, totalBilled, totalPaid, outstanding,
    customersWithOutstanding, totalCredit, voucherCredit, avgElectricityPerDay, avgGasPerDay,
    byMonth:        [{ month: "2026-10", day, night, gas }],
    byBand:         [{ band: "A", electricity, gas }],
    byPropertyType: [{ propertyType: "TERRACED", customers, electricity, gas, billed }]
  }
*/
export default function Statistics() {
  const { data: s, loading, error } = useApi(getStatistics, null);

  if (loading) return <Loading />;
  if (!s) return <Alert type="error">{error || 'Statistics are not available.'}</Alert>;

  const byMonth = s.byMonth || [];
  const byBand = s.byBand || [];
  const byProperty = s.byPropertyType || [];

  return (
    <div className="stack">
      <div className="grid-stats-6">
        <StatCard label="Customers" value={s.customers ?? 0} sub={`${s.meterReadings ?? 0} meter readings`} />
        <StatCard label="Bills" value={s.bills ?? 0} sub={`${s.unpaidBills ?? 0} unpaid`} />
        <StatCard label="Total billed" value={money(s.totalBilled)} sub={`${money(s.totalPaid)} paid`} />
        <StatCard
          label="Outstanding" value={money(s.outstanding)}
          sub={`${s.customersWithOutstanding ?? 0} customer${s.customersWithOutstanding === 1 ? '' : 's'}`}
        />
        <StatCard label="Customer credit" value={money(s.totalCredit)} sub={`${money(s.voucherCredit)} from vouchers`} />
        <StatCard
          label="Avg use per day" value={kwh(s.avgElectricityPerDay)}
          sub={`Gas ${kwh(s.avgGasPerDay)}`}
        />
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 className="h2">Energy consumption by month</h2>
          {byMonth.length === 0 ? <p className="empty">No bills yet.</p> : (
            <BarChart
              stacked
              labels={byMonth.map((m) => monthLabel(`${m.month}-01`))}
              datasets={[
                { label: 'Day electricity', data: byMonth.map((m) => toNumber(m.day)), color: COLORS.day },
                { label: 'Night electricity', data: byMonth.map((m) => toNumber(m.night)), color: COLORS.night },
                { label: 'Gas', data: byMonth.map((m) => toNumber(m.gas)), color: COLORS.gas },
              ]}
            />
          )}
        </section>
        <section className="card">
          <h2 className="h2">Consumption by council tax band</h2>
          {byBand.length === 0 ? <p className="empty">No data yet.</p> : (
            <BarChart
              labels={byBand.map((b) => `Band ${b.band}`)}
              datasets={[
                { label: 'Electricity (kWh)', data: byBand.map((b) => toNumber(b.electricity)), color: COLORS.day },
                { label: 'Gas (kWh)', data: byBand.map((b) => toNumber(b.gas)), color: COLORS.gas },
              ]}
            />
          )}
        </section>
      </div>

      <section className="card">
        <h2 className="h2">Consumption by property type</h2>
        <DataTable
          rows={byProperty}
          rowKey="propertyType"
          empty="No data yet."
          columns={[
            { key: 'propertyType', label: 'Property type', render: (r) => propertyLabel(r.propertyType) },
            { key: 'customers', label: 'Customers', num: true },
            { key: 'electricity', label: 'Electricity', num: true, render: (r) => kwh(r.electricity) },
            { key: 'gas', label: 'Gas', num: true, render: (r) => kwh(r.gas) },
            { key: 'billed', label: 'Billed', num: true, render: (r) => money(r.billed) },
          ]}
        />
      </section>
    </div>
  );
}
