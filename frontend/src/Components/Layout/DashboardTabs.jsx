import { NavLink, Outlet } from 'react-router-dom';
import '../../css/layout.css';

// Shared header + tab bar for the dashboards. `header` replaces the default title block.
export default function DashboardTabs({ title, subtitle, header, tabs }) {
  return (
    <main className="page">
      {header || (
        <div className="page-header">
          <div>
            <h1 className="h1">{title}</h1>
            {subtitle && <p className="muted">{subtitle}</p>}
          </div>
        </div>
      )}
      <nav className="tabs" aria-label="Dashboard sections">
        {tabs.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end}>{t.label}</NavLink>
        ))}
      </nav>
      <Outlet />
    </main>
  );
}
