import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBills, payBill } from '../../../api/customerApi';
import { useAuth } from '../../../context/AuthContext';
import useApi from '../../../hooks/useApi';
import Alert from '../../Common/Alert';
import DataTable from '../../Common/DataTable';
import Loading from '../../Common/Loading';
import StatusBadge from '../../Common/StatusBadge';
import { apiError, date, kwh, money, newestFirst, period, toNumber } from '../../../utils/format';

// Price per unit = charge / usage (the bill doesn't carry the tariff prices itself)
const unitPrice = (charge, usage) => (toNumber(usage) > 0 ? money(toNumber(charge) / toNumber(usage)) : '–');

export default function Bills() {
  const { user, refreshUser } = useAuth();
  const { data: bills, loading, error, reload } = useApi(getBills, []);
  const [payError, setPayError] = useState('');
  const [success, setSuccess] = useState('');
  const [paying, setPaying] = useState(false);

  const sorted = useMemo(() => [...bills].sort(newestFirst('periodEndDate')), [bills]);
  const unpaid = sorted.find((b) => b.status !== 'PAID');
  const notEnoughCredit = unpaid && toNumber(user?.energyCredit) < toNumber(unpaid.totalAmount);

  const handlePay = async () => {
    setPayError('');
    setSuccess('');
    if (notEnoughCredit) {
      setPayError('notEnough');
      return;
    }
    setPaying(true);
    try {
      await payBill(unpaid.id);
      setSuccess(`Bill paid – ${money(unpaid.totalAmount)} has been taken from your energy credit.`);
      await Promise.all([reload(), refreshUser()]);
    } catch (err) {
      const msg = apiError(err);
      setPayError(/insufficient|not enough|credit/i.test(msg) ? 'notEnough' : msg);
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <Loading />;

  const columns = [
    { key: 'period', label: 'Period', render: (b) => period(b.periodStartDate, b.periodEndDate) },
    { key: 'daysInPeriod', label: 'Days', num: true },
    { key: 'totalAmount', label: 'Total', num: true, render: (b) => money(b.totalAmount) },
    { key: 'status', label: 'Status', render: (b) => <StatusBadge status={b.status} /> },
    { key: 'paidAt', label: 'Paid on', render: (b) => (b.paidAt ? date(b.paidAt) : '–') },
  ];

  return (
    <div className="stack">
      <Alert type="error">{error}</Alert>
      <Alert type="success">{success}</Alert>

      <div className="grid-bills">
        <section className="card">
          <h2 className="h2">Most recent unpaid bill</h2>
          {!unpaid ? (
            <p className="muted">
              {bills.length ? 'You have no unpaid bills.' : 'You have no bills yet.'}{' '}
              <Link to="/customer/readings">Submit meter readings</Link>
            </p>
          ) : (
            <>
              <p className="muted">
                {date(unpaid.periodStartDate)} – {date(unpaid.periodEndDate)} ({unpaid.daysInPeriod} days)
              </p>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr><th>Meter</th><th className="num">Usage</th><th className="num">Price</th><th className="num">Cost</th></tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Electricity (day)</td><td className="num">{kwh(unpaid.daytimeUsage)}</td>
                      <td className="num">{unitPrice(unpaid.daytimeCharge, unpaid.daytimeUsage)}</td>
                      <td className="num">{money(unpaid.daytimeCharge)}</td>
                    </tr>
                    <tr>
                      <td>Electricity (night)</td><td className="num">{kwh(unpaid.nighttimeUsage)}</td>
                      <td className="num">{unitPrice(unpaid.nighttimeCharge, unpaid.nighttimeUsage)}</td>
                      <td className="num">{money(unpaid.nighttimeCharge)}</td>
                    </tr>
                    <tr>
                      <td>Gas</td><td className="num">{kwh(unpaid.gasUsage)}</td>
                      <td className="num">{unitPrice(unpaid.gasCharge, unpaid.gasUsage)}</td>
                      <td className="num">{money(unpaid.gasCharge)}</td>
                    </tr>
                    <tr>
                      <td>Standing charge</td><td className="num">{unpaid.daysInPeriod} days</td>
                      <td className="num">{unitPrice(unpaid.standingChargeTotal, unpaid.daysInPeriod)}</td>
                      <td className="num">{money(unpaid.standingChargeTotal)}</td>
                    </tr>
                    <tr className="total">
                      <td colSpan={3}>Total</td><td className="num">{money(unpaid.totalAmount)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {payError === 'notEnough' ? (
                <Alert type="error">
                  Not enough energy credit to pay this bill (you have {money(user?.energyCredit)}).{' '}
                  <Link to="/customer/top-up">Top up with a voucher</Link>
                </Alert>
              ) : (
                <Alert type="error">{payError}</Alert>
              )}

              <button type="button" className="btn btn-primary btn-block" onClick={handlePay} disabled={paying}>
                {paying ? 'Paying…' : `Pay ${money(unpaid.totalAmount)} from credit`}
              </button>
            </>
          )}
        </section>

        <section className="card">
          <h2 className="h2">All bills</h2>
          <DataTable columns={columns} rows={sorted} empty="No bills yet." />
        </section>
      </div>
    </div>
  );
}
