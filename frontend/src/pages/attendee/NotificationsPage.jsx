import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import EmptyState from '../../components/common/EmptyState';

export default function NotificationsPage() {
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48, maxWidth: 820 }}>
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.75rem' }}>Notifications</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
          </p>
        </div>
        {notifications.length > 0 && (
          <div className="flex gap-2">
            <button type="button" className="btn btn-sm btn-outline" onClick={markAllAsRead}>
              <CheckCheck size={15} /> Mark all read
            </button>
            <button type="button" className="btn btn-sm btn-ghost text-danger" onClick={clearAll}>
              <Trash2 size={15} /> Clear all
            </button>
          </div>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="All caught up!"
          description="You have no notifications right now."
        />
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markAsRead(n.id)}
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid var(--color-border)',
                background: n.read ? 'var(--color-surface)' : 'var(--color-coral-tint)',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                gap: 12,
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>{n.title}</div>
                <p className="text-muted" style={{ fontSize: '0.88rem', marginTop: 3 }}>
                  {n.message}
                </p>
                <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
              {!n.read && <span className="badge badge-coral">New</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
