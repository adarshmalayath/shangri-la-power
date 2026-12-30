// Generic table. columns: [{ key, label, num?, render?(row) }]
export default function DataTable({ columns, rows, empty = 'Nothing to show yet.', rowKey = 'id', footer }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className={c.num ? 'num' : ''}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td className="empty" colSpan={columns.length}>{empty}</td></tr>
          ) : (
            rows.map((row, i) => (
              <tr key={row[rowKey] ?? i}>
                {columns.map((c) => (
                  <td key={c.key} className={c.num ? 'num' : ''}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
          {footer}
        </tbody>
      </table>
    </div>
  );
}
