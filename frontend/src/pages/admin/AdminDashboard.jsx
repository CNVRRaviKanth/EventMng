import { useCallback, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  CheckCircle,
  DollarSign,
  Flag,
  FolderKanban,
  ShieldCheck,
  Ticket,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import SimpleBarChart from '../../components/charts/SimpleBarChart';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import {
  addCategory,
  approveEvent,
  deleteCategory,
  getAllBookings,
  getAllReports,
  getAllUsers,
  getCategories,
  getPlatformStats,
  rejectEvent,
  resolveReport,
  toggleUserStatus,
} from '../../services/adminService';
import { getFilteredEvents } from '../../services/eventService';
import { formatCurrency, formatDate } from '../../utils/formatters';

function AdminOverview({ stats, events, categories, bookings }) {
  const confirmed = bookings.filter((b) => b.status === 'confirmed');

  const revByCategory = categories.map((cat) => {
    const catEventIds = new Set(events.filter((e) => e.categoryId === cat.id).map((e) => e.id));
    const rev = confirmed
      .filter((b) => catEventIds.has(b.eventId))
      .reduce((s, b) => s + Number(b.totalPaid || 0), 0);
    return { label: cat.name, value: rev, color: cat.color || '#FF6B5B' };
  });

  const statusData = [
    { label: 'Approved Events', value: stats?.approvedEvents || 0, color: '#2A9D8F' },
    { label: 'Pending Review', value: stats?.pendingEvents || 0, color: '#D98A1B' },
    { label: 'Rejected Events', value: stats?.rejectedEvents || 0, color: '#D64545' },
  ];

  return (
    <div>
      <h1 style={{ fontSize: '1.65rem', marginBottom: 4 }}>Platform Analytics</h1>
      <p className="text-muted mb-6" style={{ fontSize: '0.9rem' }}>
        Real-time overview of EventMng users, event submissions, and ticket revenue.
      </p>

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Gross Revenue</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {formatCurrency(stats?.totalRevenue || 0)}
            </div>
          </div>
          <div className="kpi-icon"><DollarSign size={20} /></div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Total Bookings</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats?.totalBookings || 0}</div>
          </div>
          <div className="kpi-icon"><Ticket size={20} /></div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Users & Organizers</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {stats?.totalUsers || 0}{' '}
              <span className="text-muted" style={{ fontSize: '0.85rem' }}>
                ({stats?.organizersCount || 0} org)
              </span>
            </div>
          </div>
          <div className="kpi-icon"><Users size={20} /></div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Pending Approvals</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats?.pendingEvents || 0}</div>
          </div>
          <div className="kpi-icon"><ShieldCheck size={20} /></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
        <SimpleBarChart
          title="Revenue by Category"
          data={revByCategory}
          valueFormatter={(v) => formatCurrency(v)}
        />
        <SimpleBarChart
          title="Event Moderation Status"
          data={statusData}
          valueFormatter={(v) => `${v} events`}
        />
      </div>
    </div>
  );
}

function AdminApprovals({ events, users, onRefresh }) {
  const { showToast } = useToast();
  const { refreshNotifications } = useNotifications();
  const [rejectModalEvent, setRejectModalEvent] = useState(null);
  const [reason, setReason] = useState('');
  const [filter, setFilter] = useState('pending');

  const visible = events.filter((e) => (filter === 'all' ? true : e.status === filter));

  const handleApprove = async (id) => {
    try {
      await approveEvent(id);
      await refreshNotifications();
      await onRefresh();
      showToast('Event approved and published!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectModalEvent) return;
    try {
      await rejectEvent(rejectModalEvent.id, reason || 'Does not meet guidelines.');
      setRejectModalEvent(null);
      setReason('');
      await refreshNotifications();
      await onRefresh();
      showToast('Event rejected and organizer notified.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: '1.65rem' }}>Event Submissions</h1>
        <div className="flex gap-2">
          {['pending', 'approved', 'rejected', 'all'].map((st) => (
            <button
              key={st}
              className={`btn btn-sm ${filter === st ? 'btn-dark' : 'btn-outline'}`}
              onClick={() => setFilter(st)}
            >
              {st.charAt(0).toUpperCase() + st.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Organizer</th>
              <th>Date & City</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 28 }} className="text-muted">
                  No {filter} events found.
                </td>
              </tr>
            ) : (
              visible.map((ev) => {
                const org = users.find((u) => u.id === ev.organizerId);
                return (
                  <tr key={ev.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{ev.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>{ev.venue}</div>
                    </td>
                    <td>{org?.organization || org?.name || 'Organizer'}</td>
                    <td>
                      <div>{formatDate(ev.date)}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>{ev.location}</div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          ev.status === 'approved'
                            ? 'badge-success'
                            : ev.status === 'rejected'
                            ? 'badge-danger'
                            : 'badge-warning'
                        }`}
                      >
                        {ev.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        {ev.status !== 'approved' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            onClick={() => handleApprove(ev.id)}
                          >
                            <CheckCircle size={14} /> Approve
                          </button>
                        )}
                        {ev.status !== 'rejected' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => setRejectModalEvent(ev)}
                          >
                            <XCircle size={14} /> Reject
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={!!rejectModalEvent}
        onClose={() => setRejectModalEvent(null)}
        title="Reject Event Submission"
      >
        <form onSubmit={handleReject}>
          <p className="text-muted mb-3" style={{ fontSize: '0.9rem' }}>
            Provide a reason for rejecting <strong>{rejectModalEvent?.title}</strong>:
          </p>
          <div className="form-group">
            <textarea
              className="form-textarea"
              placeholder="e.g., Missing venue details or incomplete pricing..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-between" style={{ justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn btn-outline" onClick={() => setRejectModalEvent(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-danger">
              Confirm Reject
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function AdminUsers({ users, currentUserId, onRefresh }) {
  const { showToast } = useToast();
  const [roleFilter, setRoleFilter] = useState('all');

  const visible = users.filter((u) => (roleFilter === 'all' ? true : u.role === roleFilter));

  const handleToggle = async (uid) => {
    const res = await toggleUserStatus(uid);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    await onRefresh();
    showToast('User status updated.', 'success');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: '1.65rem' }}>Users & Organizers</h1>
        <div className="flex gap-2">
          {['all', 'attendee', 'organizer', 'admin'].map((r) => (
            <button
              key={r}
              className={`btn btn-sm ${roleFilter === r ? 'btn-dark' : 'btn-outline'}`}
              onClick={() => setRoleFilter(r)}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((u) => (
              <tr key={u.id}>
                <td>
                  <strong>{u.name}</strong>
                  {u.organization && (
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{u.organization}</div>
                  )}
                </td>
                <td>{u.email}</td>
                <td><span className="badge badge-warm">{u.role}</span></td>
                <td>
                  <span className={`badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                    {u.status}
                  </span>
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    disabled={u.id === currentUserId}
                    onClick={() => handleToggle(u.id)}
                  >
                    {u.status === 'active' ? 'Suspend' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminCategories({ categories, onRefresh }) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [color, setColor] = useState('#FF6B5B');

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const res = await addCategory({ name, color });
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    setName('');
    await onRefresh();
    showToast('Category added!', 'success');
  };

  const handleDelete = async (id) => {
    const res = await deleteCategory(id);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    await onRefresh();
    showToast('Category deleted.', 'info');
  };

  return (
    <div style={{ maxWidth: 720 }}>
      <h1 style={{ fontSize: '1.65rem', marginBottom: 16 }}>Event Categories</h1>

      <form onSubmit={handleAdd} className="card card-body mb-6 flex gap-3" style={{ flexWrap: 'wrap', alignItems: 'end' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <label className="form-label">Category Name</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Film & Theater"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="form-label">Accent Color</label>
          <input
            type="color"
            value={color}
            onChange={(e) => setColor(e.target.value)}
            style={{ width: 52, height: 40, padding: 2, borderRadius: 8, border: '1px solid var(--color-border)' }}
          />
        </div>
        <button type="submit" className="btn btn-primary">
          Add Category
        </button>
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Category</th>
              <th>Color</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td>
                  <span
                    style={{
                      display: 'inline-block',
                      width: 18,
                      height: 18,
                      borderRadius: 4,
                      background: c.color,
                      verticalAlign: 'middle',
                    }}
                  />
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost text-danger"
                    onClick={() => handleDelete(c.id)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminBookings({ bookings, events, users }) {
  return (
    <div>
      <h1 style={{ fontSize: '1.65rem', marginBottom: 16 }}>Platform Bookings</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Ref</th>
              <th>Attendee</th>
              <th>Event</th>
              <th>Tier & Qty</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => {
              const ev = events.find((e) => e.id === b.eventId);
              const u = users.find((usr) => usr.id === b.userId);
              return (
                <tr key={b.id}>
                  <td><code>{b.bookingRef}</code></td>
                  <td>{u?.name || 'Guest'}</td>
                  <td>{ev?.title || 'Deleted Event'}</td>
                  <td>{b.quantity}x {b.tierName}</td>
                  <td><strong>{formatCurrency(b.totalPaid)}</strong></td>
                  <td>
                    <span className={`badge ${b.status === 'confirmed' ? 'badge-success' : 'badge-danger'}`}>
                      {b.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminReports({ reports, events, users, onRefresh }) {
  const { showToast } = useToast();
  const { refreshNotifications } = useNotifications();

  const handleAction = async (reportId, action) => {
    try {
      await resolveReport(reportId, action);
      await refreshNotifications();
      await onRefresh();
      showToast(
        action === 'unpublish' ? 'Event unpublished and organizer notified.' : 'Report dismissed.',
        'info'
      );
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.65rem', marginBottom: 16 }}>Reported Events</h1>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Reporter</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {reports.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 28 }} className="text-muted">
                  No reported events.
                </td>
              </tr>
            ) : (
              reports.map((r) => {
                const ev = events.find((e) => e.id === r.eventId);
                const reporter = users.find((u) => u.id === r.reporterId);
                return (
                  <tr key={r.id}>
                    <td><strong>{ev?.title || 'Unknown Event'}</strong></td>
                    <td>{reporter?.name || 'Anonymous'}</td>
                    <td>{r.reason}</td>
                    <td>
                      <span
                        className={`badge ${
                          r.status === 'open'
                            ? 'badge-warning'
                            : r.status === 'resolved'
                            ? 'badge-success'
                            : 'badge-warm'
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td>
                      {r.status === 'open' ? (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline"
                            onClick={() => handleAction(r.id, 'dismiss')}
                          >
                            Dismiss
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => handleAction(r.id, 'unpublish')}
                          >
                            Unpublish Event
                          </button>
                        </div>
                      ) : (
                        <span className="text-muted" style={{ fontSize: '0.8rem' }}>Closed</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reports, setReports] = useState([]);

  const loadAll = useCallback(async () => {
    try {
      const [st, evs, cats, usrs, bkgs, reps] = await Promise.all([
        getPlatformStats(),
        getFilteredEvents({ includeUnapproved: true }),
        getCategories(),
        getAllUsers(),
        getAllBookings(),
        getAllReports(),
      ]);
      setStats(st);
      setEvents(evs);
      setCategories(cats);
      setUsers(usrs);
      setBookings(bkgs);
      setReports(reps);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const navItems = [
    { to: '/admin', label: 'Analytics', icon: BarChart3, end: true },
    { to: '/admin/approvals', label: 'Approvals', icon: ShieldCheck, badge: stats?.pendingEvents || 0 },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/categories', label: 'Categories', icon: FolderKanban },
    { to: '/admin/bookings', label: 'Bookings', icon: Ticket },
    { to: '/admin/reports', label: 'Reports', icon: Flag, badge: stats?.openReports || 0 },
  ];

  return (
    <DashboardLayout
      title="Admin Console"
      subtitle="Platform Moderation"
      navItems={navItems}
    >
      <Routes>
        <Route
          index
          element={<AdminOverview stats={stats} events={events} categories={categories} bookings={bookings} />}
        />
        <Route path="approvals" element={<AdminApprovals events={events} users={users} onRefresh={loadAll} />} />
        <Route
          path="users"
          element={<AdminUsers users={users} currentUserId={user?.id} onRefresh={loadAll} />}
        />
        <Route path="categories" element={<AdminCategories categories={categories} onRefresh={loadAll} />} />
        <Route path="bookings" element={<AdminBookings bookings={bookings} events={events} users={users} />} />
        <Route
          path="reports"
          element={<AdminReports reports={reports} events={events} users={users} onRefresh={loadAll} />}
        />
      </Routes>
    </DashboardLayout>
  );
}
