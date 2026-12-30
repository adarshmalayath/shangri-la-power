import { useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getCustomer } from '../../../api/adminApi';
import useApi from '../../../hooks/useApi';
import Alert from '../../Common/Alert';
import DataTable from '../../Common/DataTable';
import Loading from '../../Common/Loading';
import StatusBadge, { PaymentTypeBadge } from '../../Common/StatusBadge';
import { date, kwh, money, newestFirst, period, propertyLabel, toNumber } from '../../../utils/format';

/*
  Expects GET /api/admin/customers/{id} →
  { customer: { id, fullName, email, address, postcode, councilTaxBand, propertyType, energyCredit, createdAt },
    readings: [MeterReadingResponse], bills: [BillResponse], payments: [PaymentResponse] }
*/
export default function CustomerDetail() {
  const { id } = useParams();
  const load = useCallback(() => getCustomer(id), [id]);
  const { data, loading, error } = useApi(load, null);

  if (loading) return <Loading />;

  const back = <Link to="/admin/customers" className="back-link">← All customers</Link>;
  if (!data?.customer) {
    return (
      <div className="stack">
        {back}
        <Alert type="error">{error || 'Customer not found.'}</Alert>
      </div>
    );
  }

  const { customer: c } = data;
  const readings = [...(data.readings || [])].sort(newestFirst('readingDate'));
  const bills = [...(data.bills || [])].sort(newestFirst('periodEndDate'));
  const payments = [...(data.payments || [])].sort(newestFirst('createdAt'));

  // Average consumption from the customer's bills
  const n = bills.length;
  const days = bills.reduce((s, b) => s + toNumber(b.daysInPeriod), 0);
  const elec = bills.reduce((s, b) => s + toNumber(b.daytimeUsage) + toNumber(b.nighttimeUsage), 0);
  const gas = bills.reduce((s, b) => s + toNumber(b.gasUsage), 0);

  return (
    <div className="stack">
      {back}
      <div className="grid-detail">
        <section className="card" style={{ gap: 8 }}>
          <h2 className="h2">{c.fullName}</h2>
          <p className="muted">{c.email}</p>
          <p>{[c.address, c.postcode].filter(Boolean).join(', ')}</p>
          <p>{propertyLabel(c.propertyType)}{c.councilTaxBand ? ` · Council tax band ${c.councilTaxBand}` : ''}</p>
          <p>Credit {money(c.energyCredit)}</p>
          {c.createdAt && <p>Joined {date(c.createdAt)}</p>}
        </section>

        <section className="card">
          <h2 className="h2">Average consumption</h2>
          <div className="grid-metrics">
            <div className="metric"><span className="small muted">Electricity / period</span><span className="metric-value">{kwh(n ? elec / n : 0)}</span></div>
            <div className="metric"><span className="small muted">Gas / period</span><span className="metric-value">{kwh(n ? gas / n : 0)}</span></div>
            <div className="metric"><span className="small muted">Electricity / day</span><span className="metric-value">{kwh(days ? elec / days : 0)}</span></div>
            <div className="metric"><span className="small muted">Gas / day</span><span className="metric-value">{kwh(days ? gas / days : 0)}</span></div>
          </div>
          <p className="small muted">
            {n ? `Based on ${n} billing period${n === 1 ? '' : 's'} covering ${days} days.` : 'No bills yet.'}
          </p>
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 className="h2">Meter readings</h2>
          <DataTable
            rows={readings}
            empty="No meter readings yet."
            columns={[
              { key: 'readingDate', label: 'Date', render: (r) => date(r.readingDate) },
              { key: 'day', label: 'Day', num: true, render: (r) => kwh(r.daytimeReading) },
              { key: 'night', label: 'Night', num: true, render: (r) => kwh(r.nighttimeReading) },
              { key: 'gas', label: 'Gas', num: true, render: (r) => kwh(r.gasReading) },
            ]}
          />
        </section>

        <section className="card">
          <h2 className="h2">Bills &amp; payments</h2>
          <DataTable
            rows={bills}
            empty="No bills yet."
            columns={[
              { key: 'period', label: 'Period', render: (b) => period(b.periodStartDate, b.periodEndDate) },
              { key: 'total', label: 'Total', num: true, render: (b) => money(b.totalAmount) },
              { key: 'status', label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
            ]}
          />
          {payments.length > 0 && (
            <DataTable
              rows={payments}
              columns={[
                { key: 'createdAt', label: 'Date', render: (p) => date(p.createdAt) },
                { key: 'type', label: 'Type', render: (p) => <PaymentTypeBadge type={p.paymentType} /> },
                { key: 'ref', label: 'Reference', render: (p) => (p.voucherCode ? `ESSV ${p.voucherCode}` : p.billId ? `Bill #${p.billId}` : '–') },
                { key: 'amount', label: 'Amount', num: true, render: (p) => money(p.amount) },
              ]}
            />
          )}
        </section>
      </div>
    </div>
  );
}
