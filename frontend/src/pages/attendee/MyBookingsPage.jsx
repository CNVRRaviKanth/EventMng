import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, QrCode, Ticket, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { cancelBooking, getUserBookings } from '../../services/bookingService';
import { getFilteredEvents } from '../../services/eventService';
import ETicketModal from '../../components/tickets/ETicketModal';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency, formatDate, formatTime, isPastEvent } from '../../utils/formatters';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();
  const { showToast } = useToast();

  const [tab, setTab] = useState('upcoming');
  const [bookings, setBookings] = useState([]);
  const [eventsMap, setEventsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [ticketModal, setTicketModal] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bkgs, evs] = await Promise.all([
        getUserBookings(),
        getFilteredEvents({ includeUnapproved: true }),
      ]);
      setBookings(bkgs);
      const map = {};
      evs.forEach((e) => {
        map[e.id] = e;
      });
      setEventsMap(map);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCancel = async (bookingId) => {
    const res = await cancelBooking(bookingId);
    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }
    await loadData();
    await refreshNotifications();
    showToast('Booking cancelled and seats restored.', 'info');
  };

  const filtered = bookings.filter((b) => {
    const ev = eventsMap[b.eventId];
    const past = ev ? isPastEvent(ev.date) : false;
    if (tab === 'cancelled') return b.status === 'cancelled';
    if (tab === 'past') return b.status === 'confirmed' && past;
    return b.status === 'confirmed' && !past;
  });

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div className="flex items-center justify-between mb-6" style={{ flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: '1.75rem' }}>My Bookings</h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Download e-tickets, inspect QR passes, or manage your upcoming reservations.
          </p>
        </div>
        <Link to="/" className="btn btn-primary">
          Explore More Events
        </Link>
      </div>

      <div className="tabs">
        <button
          className={`tab-btn ${tab === 'upcoming' ? 'active' : ''}`}
          onClick={() => setTab('upcoming')}
        >
          Upcoming
        </button>
        <button
          className={`tab-btn ${tab === 'past' ? 'active' : ''}`}
          onClick={() => setTab('past')}
        >
          Past Events
        </button>
        <button
          className={`tab-btn ${tab === 'cancelled' ? 'active' : ''}`}
          onClick={() => setTab('cancelled')}
        >
          Cancelled
        </button>
      </div>

      {loading ? (
        <div className="card card-body" style={{ textAlign: 'center', padding: 40 }}>
          <p className="text-muted">Loading your bookings...</p>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title={`No ${tab} bookings`}
          description="When you book tickets for events, your e-tickets and booking details will appear here."
          action={
            <Link to="/" className="btn btn-primary">
              Browse Events
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map((b) => {
            const ev = eventsMap[b.eventId];
            if (!ev) return null;
            return (
              <div
                key={b.id}
                className="card card-body"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
                    <code style={{ fontWeight: 700, color: 'var(--color-coral-active)' }}>
                      {b.bookingRef}
                    </code>
                    <span className={`badge ${b.status === 'confirmed' ? 'badge-success' : 'badge-danger'}`}>
                      {b.status}
                    </span>
                    <span className="badge badge-warm">
                      {b.quantity}x {b.tierName}
                    </span>
                  </div>
                  <Link to={`/events/${ev.id}`}>
                    <h3 style={{ fontSize: '1.15rem' }}>{ev.title}</h3>
                  </Link>
                  <div className="flex items-center gap-4 text-muted" style={{ fontSize: '0.85rem', flexWrap: 'wrap' }}>
                    <span className="flex items-center gap-1" style={{ gap: 5 }}>
                      <Calendar size={14} /> {formatDate(ev.date)} · {formatTime(ev.time)}
                    </span>
                    <span className="flex items-center gap-1" style={{ gap: 5 }}>
                      <MapPin size={14} /> {ev.venue}, {ev.location}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3" style={{ flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'right', marginRight: 8 }}>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                      {formatCurrency(b.totalPaid)}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {b.paymentMethod}
                    </div>
                  </div>

                  {b.status === 'confirmed' && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => setTicketModal({ booking: b, event: ev })}
                      >
                        <QrCode size={15} /> E-Ticket
                      </button>
                      {!isPastEvent(ev.date) && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline text-danger"
                          onClick={() => handleCancel(b.id)}
                        >
                          <XCircle size={15} /> Cancel
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ETicketModal
        booking={ticketModal?.booking}
        event={ticketModal?.event}
        user={user}
        isOpen={!!ticketModal}
        onClose={() => setTicketModal(null)}
      />
    </div>
  );
}
