import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCustomers } from '../../../api/adminApi';
import useApi from '../../../hooks/useApi';
import Alert from '../../Common/Alert';
import DataTable from '../../Common/DataTable';
import Field from '../../Common/Field';
import Loading from '../../Common/Loading';
import { money, propertyLabel, toNumber } from '../../../utils/format';

export default function Customers() {
  const { data: customers, loading, error } = useApi(getCustomers, []);
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter((c) =>
      [c.fullName, c.email, c.postcode].some((v) => String(v || '').toLowerCase().includes(q)),
    );
  }, [customers, query]);

  if (loading) return <Loading />;

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2 className="h2" style={{ fontSize: 20 }}>Customers</h2>
          <p className="muted">Select a customer to see readings, bills, payments and average consumption.</p>
        </div>
        <div style={{ width: 256, maxWidth: '100%' }}>
          <Field
            label="Search" id="search" type="search" placeholder="Search by name, email or postcode"
            value={query} onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <Alert type="error">{error}</Alert>
      <DataTable
        rows={rows}
        empty={query ? 'No customers match your search.' : 'No customers have registered yet.'}
        columns={[
          { key: 'fullName', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'postcode', label: 'Postcode', render: (c) => c.postcode || '–' },
          { key: 'band', label: 'Band', render: (c) => c.councilTaxBand || '–' },
          { key: 'propertyType', label: 'Property', render: (c) => propertyLabel(c.propertyType) },
          { key: 'energyCredit', label: 'Credit', num: true, render: (c) => money(c.energyCredit) },
          { key: 'billCount', label: 'Bills', num: true, render: (c) => c.billCount ?? 0 },
          {
            key: 'unpaid', label: 'Unpaid', num: true,
            render: (c) => (toNumber(c.unpaidTotal) > 0
              ? <span className="text-danger">{money(c.unpaidTotal)}</span>
              : '–'),
          },
          {
            key: 'view', label: '',
            render: (c) => <Link to={`/admin/customers/${c.id}`} className="btn btn-secondary">View</Link>,
          },
        ]}
      />
    </section>
  );
}
