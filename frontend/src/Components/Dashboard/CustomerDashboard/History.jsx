import { useMemo } from 'react';
import { getMeterReadings, getPayments } from '../../../api/customerApi';
import { useAuth } from '../../../context/AuthContext';
import useApi from '../../../hooks/useApi';
import Alert from '../../Common/Alert';
import DataTable from '../../Common/DataTable';
import Loading from '../../Common/Loading';
import { PaymentTypeBadge } from '../../Common/StatusBadge';
import { date, kwh, money, newestFirst, toNumber } from '../../../utils/format';

const loadAll = () => Promise.all([getMeterReadings(), getPayments()]);

// Credit change caused by a payment: top-ups add, bill payments from credit subtract
const delta = (p) => {
  if (p.status && p.status !== 'SUCCESS') return 0;
  if (p.paymentType === 'CREDIT_TOPUP') return toNumber(p.amount);
  return p.paymentMethod === 'ESSV_VOUCHER' ? 0 : -toNumber(p.amount);
};

export default function History() {
  const { user } = useAuth();
  const { data, loading, error } = useApi(loadAll, [[], []]);
  const [readings, payments] = data;

  const sortedReadings = useMemo(() => [...readings].sort(newestFirst('readingDate')), [readings]);

  // Work out the balance after each payment, starting from today's credit and going back in time
  const paymentRows = useMemo(() => {
    let balance = toNumber(user?.energyCredit);
    return [...payments].sort(newestFirst('createdAt')).map((p) => {
      const row = { ...p, balance, delta: delta(p) };
      balance -= row.delta;
      return row;
    });
  }, [payments, user?.energyCredit]);

  if (loading) return <Loading />;

  return (
    <div className="stack">
      <Alert type="error">{error}</Alert>
      <div className="grid-2">
        <section className="card">
          <h2 className="h2">Meter readings</h2>
          <DataTable
            rows={sortedReadings}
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
          <h2 className="h2">Payments &amp; top-ups</h2>
          <DataTable
            rows={paymentRows}
            empty="No payments or top-ups yet."
            columns={[
              { key: 'createdAt', label: 'Date', render: (p) => date(p.createdAt) },
              { key: 'type', label: 'Type', render: (p) => <PaymentTypeBadge type={p.paymentType} /> },
              {
                key: 'ref', label: 'Reference',
                render: (p) => (p.voucherCode ? `ESSV ${p.voucherCode}` : p.billId ? `Bill #${p.billId}` : '–'),
              },
              {
                key: 'amount', label: 'Amount', num: true,
                render: (p) => `${p.paymentType === 'CREDIT_TOPUP' ? '+' : '−'}${money(p.amount)}`,
              },
              { key: 'balance', label: 'Balance', num: true, render: (p) => money(p.balance) },
            ]}
          />
        </section>
      </div>
    </div>
  );
}
