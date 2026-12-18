import { NavLink } from 'react-router-dom';

export default function DashboardLayout({ title, subtitle, navItems, children }) {
  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar no-print">
        <div style={{ padding: '4px 10px 12px', borderBottom: '1px solid var(--color-border)', marginBottom: 6 }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-coral-active)', letterSpacing: '0.04em' }}>
            {title}
          </div>
          {subtitle && (
            <div className="text-muted" style={{ fontSize: '0.8rem', marginTop: 2 }}>
              {subtitle}
            </div>
          )}
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              {Icon && <Icon size={17} />}
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="badge badge-coral" style={{ marginLeft: 'auto', fontSize: '0.7rem' }}>
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </aside>
      <section className="dashboard-main">{children}</section>
    </div>
  );
}
