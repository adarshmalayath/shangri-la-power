import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getBills, getCurrentTariff, getMeterReadings } from '../../../api/customerApi';
import { checkCouncilTax } from '../../../api/authApi';
import { useAuth } from '../../../context/AuthContext';
import useApi from '../../../hooks/useApi';
import StatCard from '../../Common/StatCard';
import Alert from '../../Common/Alert';
import BarChart from '../../Common/BarChart';
import { COLORS } from '../../../utils/chartColors';
import Loading from '../../Common/Loading';
import { date, kwh, money, monthLabel, newestFirst, rate, toNumber } from '../../../utils/format';

const loadAll = () => Promise.all([getBills(), getMeterReadings(), getCurrentTariff().catch(() => null)]);

export default function Overview() {
  const { user } = useAuth();
  const { data, loading, error } = useApi(loadAll, [[], [], null]);
  const [bills, readings, tariff] = data;
  const [lookedUpBand, setLookedUpBand] = useState(null);
  const band = user?.councilTaxBand || lookedUpBand;

  // Council tax band: use the value on the user if the backend sends it, otherwise ask the council service
  useEffect(() => {
    if (user?.councilTaxBand || !user?.postcode) return;
    checkCouncilTax(user.postcode, user.address)
      .then((r) => r?.band && setLookedUpBand(r.band))
      .catch(() => {});
  }, [user?.councilTaxBand, user?.postcode, user?.address]);

  const sortedBills = useMemo(() => [...bills].sort(newestFirst('periodEndDate')), [bills]);
  const unpaid = sortedBills.find((b) => b.status !== 'PAID');
  const latestReading = useMemo(() => [...readings].sort(newestFirst('readingDate'))[0], [readings]);

  const totalBilled = bills.reduce((s, b) => s + toNumber(b.totalAmount), 0);
  const totalDays = bills.reduce((s, b) => s + toNumber(b.daysInPeriod), 0);
  const avgPerDay = totalDays ? totalBilled / totalDays : 0;

  const chartBills = [...bills].sort(newestFirst('periodEndDate')).reverse().slice(-12);

  if (loading) return <Loading />;

  return (
    <div className="stack">
      <Alert type="error">{error}</Alert>

      <div className="grid-stats">
        <StatCard label="Energy credit" value={money(user?.energyCredit)} sub="Available to pay bills" />
        <StatCard
          label="Unpaid bill"
          value={money(unpaid?.totalAmount)}
          sub={unpaid ? `Period ending ${date(unpaid.periodEndDate)}` : 'All bills paid'}
        />
        <StatCard
          label="Average cost per day"
          value={money(avgPerDay)}
          sub={`${bills.length} bill${bills.length === 1 ? '' : 's'}, ${money(totalBilled)} in total`}
        />
        <StatCard label="Council tax band" value={band || '–'} sub="From the council register" />
      </div>

      {unpaid ? (
        <div className="alert-row">
          <Alert type="warning">You have an unpaid bill of {money(unpaid.totalAmount)}.</Alert>
          <Link to="/customer/bills" className="btn btn-primary">View &amp; pay</Link>
        </div>
      ) : (
        bills.length > 0 && <Alert type="success">All your bills are paid. Thank you!</Alert>
      )}

      <div className="grid-main-side">
        <section className="card">
          <h2 className="h2">Energy use per billing period</h2>
          {chartBills.length === 0 ? (
            <p className="empty">
              No bills yet. <Link to="/customer/readings">Submit your meter readings</Link> to get your first bill.
            </p>
          ) : (
            <BarChart
              stacked
              labels={chartBills.map((b) => monthLabel(b.periodEndDate))}
              datasets={[
                { label: 'Day electricity', data: chartBills.map((b) => toNumber(b.daytimeUsage)), color: COLORS.day },
                { label: 'Night electricity', data: chartBills.map((b) => toNumber(b.nighttimeUsage)), color: COLORS.night },
                { label: 'Gas', data: chartBills.map((b) => toNumber(b.gasUsage)), color: COLORS.gas },
              ]}
            />
          )}
        </section>

        <section className="card">
          <h2 className="h2">Current tariff</h2>
          {tariff ? (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Meter</th><th className="num">Price</th></tr></thead>
                <tbody>
                  <tr><td>Electricity (day)</td><td className="num">{rate(tariff.daytimeElectricityPrice)}</td></tr>
                  <tr><td>Electricity (night)</td><td className="num">{rate(tariff.nighttimeElectricityPrice)}</td></tr>
                  <tr><td>Gas</td><td className="num">{rate(tariff.gasPrice)}</td></tr>
                  <tr><td>Standing charge</td><td className="num">{rate(tariff.standingCharge, 'day')}</td></tr>
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No tariff has been set yet.</p>
          )}

          <p style={{ fontWeight: 500 }}>Latest meter readings</p>
          {latestReading ? (
            <div className="muted" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <p>Date: {date(latestReading.readingDate)}</p>
              <p>Day: {kwh(latestReading.daytimeReading)}</p>
              <p>Night: {kwh(latestReading.nighttimeReading)}</p>
              <p>Gas: {kwh(latestReading.gasReading)}</p>
            </div>
          ) : (
            <p className="muted">No readings submitted yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
