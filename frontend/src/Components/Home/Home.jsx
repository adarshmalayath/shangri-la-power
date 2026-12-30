import { Link } from 'react-router-dom';
import Alert from '../Common/Alert';
import iconMeter from '../../assets/icons/icon-meter.svg';
import iconBill from '../../assets/icons/icon-bill.svg';
import iconVoucher from '../../assets/icons/icon-voucher.svg';
import iconChart from '../../assets/icons/icon-chart.svg';
import '../../css/layout.css';

const features = [
  { icon: iconMeter, title: 'Submit meter readings', text: 'Day, night and gas readings in seconds.' },
  { icon: iconBill, title: 'View & pay bills', text: 'Pay your latest bill straight from your energy credit.' },
  { icon: iconVoucher, title: 'Redeem vouchers', text: 'Type or scan the QR code on your ESSV voucher.' },
  { icon: iconChart, title: 'Track your usage', text: 'Charts of your electricity and gas use over time.' },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <p className="label" style={{ color: 'var(--accent)' }}>Shangri-La Power</p>
          <h1 className="h-display">Affordable, sustainable energy for the Valley of Shangri-La</h1>
          <p className="muted">
            Submit meter readings, pay your bills and top up with Energy Support Scheme Vouchers – all in one
            place. Every new account starts with £500 of energy credit.
          </p>
          <div className="btn-row">
            <Link to="/register" className="btn btn-primary">Create an account</Link>
            <Link to="/login" className="btn btn-secondary">Sign in</Link>
          </div>
        </div>
      </section>

      <section className="features">
        <h2 className="h1">Everything you need to manage your energy</h2>
        <div className="feature-grid">
          {features.map((f) => (
            <div className="card feature" key={f.title}>
              <div className="feature-icon"><img src={f.icon} alt="" width="24" height="24" /></div>
              <h3 className="h2">{f.title}</h3>
              <p className="muted">{f.text}</p>
            </div>
          ))}
        </div>
        <Alert type="info">
          The Shangri-La Council is paying 200 SLD to residents whose homes are in council tax bands A to D.
        </Alert>
      </section>

      <footer className="footer">
        <p>© 2026 Shangri-La Power (SLP)</p>
        <p>CO3102/CO7102 coursework prototype</p>
      </footer>
    </>
  );
}
