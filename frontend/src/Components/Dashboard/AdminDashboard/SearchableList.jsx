import { useMemo, useState } from 'react';
import Alert from '../../Common/Alert';
import DataTable from '../../Common/DataTable';
import Field from '../../Common/Field';
import Loading from '../../Common/Loading';

// Card with a title, a search box and a table – used by the admin list pages
export default function SearchableList({ title, placeholder, rows, columns, searchText, loading, error, empty }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((r) => searchText(r).toLowerCase().includes(q)) : rows;
  }, [rows, query, searchText]);

  if (loading) return <Loading />;

  return (
    <section className="card">
      <div className="card-head" style={{ alignItems: 'center' }}>
        <h2 className="h2">{title}</h2>
        <div style={{ width: 256, maxWidth: '100%' }}>
          <Field
            label="Search" id="search" type="search" placeholder={placeholder}
            value={query} onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>
      <Alert type="error">{error}</Alert>
      <DataTable rows={filtered} columns={columns} empty={query ? 'Nothing matches your search.' : empty} />
    </section>
  );
}
