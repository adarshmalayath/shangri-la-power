import { useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { firstName, money } from '../../utils/format';
import DashboardTabs from './DashboardTabs';

const customerTabs = [
  { to: '/customer', label: 'Overview', end: true },
  { to: '/customer/readings', label: 'Submit readings' },
  { to: '/customer/bills', label: 'Bills' },
  { to: '/customer/top-up', label: 'Top up' },
  { to: '/customer/history', label: 'History' },
];

// Customer dashboard frame: greeting, address and live energy credit above the tabs
export default function CustomerLayout() {
  const { user, refreshUser } = useAuth();

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const address = [user?.address, user?.postcode].filter(Boolean).join(', ');

  const header = (
    <div className="page-header">
      <div>
        <h1 className="h1">Hello, {firstName(user?.fullName)}</h1>
        {address && <p className="muted">{address}</p>}
      </div>
      <div className="credit">
        <p className="small muted">Energy credit</p>
        <p className="credit-value">{money(user?.energyCredit)}</p>
      </div>
    </div>
  );

  return <DashboardTabs header={header} tabs={customerTabs} />;
}
