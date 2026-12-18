import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  Calendar,
  DollarSign,
  Download,
  Edit,
  PlusCircle,
  Ticket,
  Trash2,
  Users,
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import SimpleBarChart from '../../components/charts/SimpleBarChart';
import EventFormPage from './EventFormPage';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { deleteEvent, getCategories, getFilteredEvents } from '../../services/eventService';
import { getOrganizerAnalytics, getOrganizerAttendees } from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportToCsv } from '../../utils/csvExport';

function OrganizerOverview({ analytics }) {
  const revenueByEvent = (analytics?.revenue_by_event || []).map((item) => ({
    label: item.title,
    value: item.revenue,
    color: '#FF6B5B',
  }));

  const tierMap = analytics?.tickets_by_tier || { Regular: 0, Premium: 0, VIP: 0 };
  const tierData = Object.keys(tierMap).map((k) => ({
    label: `${k} Tier`,
    value: tierMap[k],
    color: '#1E2022',
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.65rem' }}>Organizer Overview</h1>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Track ticket sales, event approvals, and revenue performance.
          </p>
        </div>
        <Link to="/organizer/events/new" className="btn btn-primary">
          <PlusCircle size={16} /> Create Event
        </Link>
      </div>

      <div className="kpi-grid">
        <div className="card kpi-card">
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Total Revenue</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>
              {formatCurrency(analytics?.total_revenue || 0)}
            </div>
          </div>
          <div className="kpi-icon"><DollarSign size={20} /></div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>Tickets Sold</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{analytics?.tickets_sold || 0}</div>
          </div>
          <div className="kpi-icon"><Ticket size={20} /></div>
        </div>
        <div className="card kpi-card">
          <div>
            <div className="text-muted" style={{ fontSize: '0.8rem', fontWeight: 600 }}>My Events</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{analytics?.events_count || 0}</div>
          </div>
          <div className="kpi-icon"><Calendar size={20} /></div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 18 }}>
        <SimpleBarChart
          title="Revenue by Event"
          data={revenueByEvent}
          valueFormatter={(v) => formatCurrency(v)}
        />
        <SimpleBarChart
          title="Tickets Sold by Tier"
          data={tierData}
          valueFormatter={(v) => `${v} tickets`}
        />
      </div>
    </div>
  );
}

function OrganizerEvents({ events, categories, onDelete }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: '1.65rem' }}>My Events</h1>
        <Link to="/organizer/events/new" className="btn btn-primary">
          <PlusCircle size={16} /> Create New Event
        </Link>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Date & City</th>
              <th>Seats Sold</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: 28 }} className="text-muted">
                  You haven&apos;t created any events yet.
                </td>
              </tr>
            ) : (
              events.map((ev) => {
                const cat = categories.find((c) => c.id === ev.categoryId);
                const sold = ev.tiers.reduce((s, t) => s + t.bookedSeats, 0);
                const total = ev.tiers.reduce((s, t) => s + t.totalSeats, 0);
                return (
                  <tr key={ev.id}>
                    <td>
                      <div style={{ fontWeight: 700 }}>{ev.title}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>{cat?.name}</div>
                      {ev.status === 'rejected' && ev.rejectionReason && (
                        <div className="text-danger" style={{ fontSize: '0.76rem', marginTop: 2 }}>
                          Reason: {ev.rejectionReason}
                        </div>
                      )}
                    </td>
                    <td>
                      <div>{formatDate(ev.date)}</div>
                      <div className="text-muted" style={{ fontSize: '0.78rem' }}>{ev.location}</div>
                    </td>
                    <td>
                      <strong>{sold}</strong> / {total}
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
                        <Link to={`/organizer/events/edit/${ev.id}`} className="btn btn-sm btn-outline">
                          <Edit size={14} /> Edit
                        </Link>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost text-danger"
                          onClick={() => onDelete(ev.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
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

function OrganizerAttendees({ events }) {
  const [selectedEventId, setSelectedEventId] = useState('all');
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState([]);

  useEffect(() => {
    getOrganizerAttendees(selectedEventId, search)
      .then(setRows)
      .catch(() => setRows([]));
  }, [selectedEventId, search]);

  const handleExport = () => {
    const csvRows = rows.map((r) => ({
      BookingRef: r.booking_ref,
      Event: r.event_title,
      Attendee: r.attendee_name,
      Email: r.attendee_email,
      Tier: r.tier_name,
      Quantity: r.quantity,
      TotalPaid: r.total_paid,
      Status: r.status,
    }));
    exportToCsv('eventmng-attendees.csv', csvRows);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <h1 style={{ fontSize: '1.65rem' }}>Registrations & Attendees</h1>
        <button
          type="button"
          className="btn btn-dark"
          onClick={handleExport}
          disabled={rows.length === 0}
        >
          <Download size={16} /> Export CSV
        </button>
      </div>

      <div className="card card-body mb-4 flex gap-3" style={{ flexWrap: 'wrap' }}>
        <select
          className="form-select"
          style={{ maxWidth: 260 }}
          value={selectedEventId}
          onChange={(e) => setSelectedEventId(e.target.value)}
        >
          <option value="all">All My Events</option>
          {events.map((ev) => (
            <option key={ev.id} value={ev.id}>
              {ev.title}
            </option>
          ))}
        </select>
        <input
          type="text"
          className="form-input"
          style={{ maxWidth: 280 }}
          placeholder="Search attendee or booking ref..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Booking Ref</th>
              <th>Attendee</th>
              <th>Event</th>
              <th>Tier & Qty</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 28 }} className="text-muted">
                  No registrations found.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.booking_id}>
                  <td><code>{r.booking_ref}</code></td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{r.attendee_name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>{r.attendee_email}</div>
                  </td>
                  <td>{r.event_title}</td>
                  <td>{r.quantity}x {r.tier_name}</td>
                  <td><strong>{formatCurrency(r.total_paid)}</strong></td>
                  <td>
                    <span className={`badge ${r.status === 'confirmed' ? 'badge-success' : 'badge-danger'}`}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OrganizerDashboard() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    try {
      const [evs, cats, stats] = await Promise.all([
        getFilteredEvents({ organizerId: user.id, includeUnapproved: true }),
        getCategories(),
        getOrganizerAnalytics(),
      ]);
      setEvents(evs);
      setCategories(cats);
      setAnalytics(stats);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [user, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (eventId) => {
    try {
      await deleteEvent(eventId);
      await loadData();
      showToast('Event deleted.', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const navItems = [
    { to: '/organizer', label: 'Overview', icon: BarChart3, end: true },
    { to: '/organizer/events', label: 'My Events', icon: Calendar },
    { to: '/organizer/events/new', label: 'Create Event', icon: PlusCircle },
    { to: '/organizer/attendees', label: 'Attendees', icon: Users },
  ];

  return (
    <DashboardLayout
      title="Organizer Hub"
      subtitle={user?.organization || user?.name}
      navItems={navItems}
    >
      <Routes>
        <Route index element={<OrganizerOverview analytics={analytics} />} />
        <Route
          path="events"
          element={<OrganizerEvents events={events} categories={categories} onDelete={handleDelete} />}
        />
        <Route path="events/new" element={<EventFormPage onSaved={loadData} />} />
        <Route path="events/edit/:id" element={<EventFormPage onSaved={loadData} />} />
        <Route path="attendees" element={<OrganizerAttendees events={events} />} />
      </Routes>
    </DashboardLayout>
  );
}
