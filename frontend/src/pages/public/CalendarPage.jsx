import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import MonthlyCalendar from '../../components/calendar/MonthlyCalendar';
import WeeklyCalendar from '../../components/calendar/WeeklyCalendar';
import Modal from '../../components/common/Modal';
import { getCategories, getFilteredEvents } from '../../services/eventService';
import { formatCurrency, formatDate, formatTime, getLowestPrice } from '../../utils/formatters';

export default function CalendarPage() {
  const [view, setView] = useState('month');
  const [currentDate, setCurrentDate] = useState(() => new Date(2026, 11, 14));
  const [categoryId, setCategoryId] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [categories, setCategories] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    getCategories().then(setCategories).catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    getFilteredEvents({ categoryId })
      .then(setEvents)
      .catch(() => setEvents([]));
  }, [categoryId]);

  const handlePrev = () => {
    const next = new Date(currentDate);
    if (view === 'month') next.setMonth(next.getMonth() - 1);
    else next.setDate(next.getDate() - 7);
    setCurrentDate(next);
  };

  const handleNext = () => {
    const next = new Date(currentDate);
    if (view === 'month') next.setMonth(next.getMonth() + 1);
    else next.setDate(next.getDate() + 7);
    setCurrentDate(next);
  };

  const headerLabel = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 40 }}>
      <div
        className="flex items-center justify-between mb-6"
        style={{ flexWrap: 'wrap', gap: 14 }}
      >
        <div>
          <h1 style={{ fontSize: '1.75rem', display: 'flex', alignItems: 'center', gap: 10 }}>
            <CalendarIcon size={24} color="#FF6B5B" /> Interactive Event Calendar
          </h1>
          <p className="text-muted" style={{ fontSize: '0.92rem' }}>
            Switch between monthly and weekly schedules and click any event to preview details.
          </p>
        </div>

        <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
          <select
            className="form-select"
            style={{ width: 190 }}
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="flex" style={{ background: 'var(--color-surface-warm)', padding: 4, borderRadius: 10 }}>
            <button
              type="button"
              className={`btn btn-sm ${view === 'month' ? 'btn-dark' : 'btn-ghost'}`}
              onClick={() => setView('month')}
            >
              Monthly
            </button>
            <button
              type="button"
              className={`btn btn-sm ${view === 'week' ? 'btn-dark' : 'btn-ghost'}`}
              onClick={() => setView('week')}
            >
              Weekly
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="card card-body mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-sm btn-outline" onClick={handlePrev}>
            <ChevronLeft size={16} />
          </button>
          <button type="button" className="btn btn-sm btn-outline" onClick={handleNext}>
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </button>
        </div>
        <h2 style={{ fontSize: '1.2rem' }}>{headerLabel}</h2>
        <span className="text-muted" style={{ fontSize: '0.85rem' }}>
          {events.length} scheduled events
        </span>
      </div>

      {view === 'month' ? (
        <MonthlyCalendar
          currentDate={currentDate}
          events={events}
          onSelectEvent={setSelectedEvent}
        />
      ) : (
        <WeeklyCalendar
          currentDate={currentDate}
          events={events}
          onSelectEvent={setSelectedEvent}
        />
      )}

      {/* Event Preview Modal */}
      <Modal
        isOpen={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || 'Event Preview'}
      >
        {selectedEvent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="text-coral" style={{ fontWeight: 700, fontSize: '0.9rem' }}>
              {formatDate(selectedEvent.date)} · {formatTime(selectedEvent.time)} –{' '}
              {formatTime(selectedEvent.endTime)}
            </div>
            <div className="flex items-center gap-2 text-muted" style={{ fontSize: '0.9rem' }}>
              <MapPin size={16} />
              <span>
                {selectedEvent.venue}, {selectedEvent.location}
              </span>
            </div>
            <p className="text-muted" style={{ fontSize: '0.92rem' }}>
              {selectedEvent.description}
            </p>
            <div
              className="flex items-center justify-between mt-2"
              style={{ paddingTop: 12, borderTop: '1px solid var(--color-border)' }}
            >
              <strong>From {formatCurrency(getLowestPrice(selectedEvent.tiers))}</strong>
              <Link
                to={`/events/${selectedEvent.id}`}
                className="btn btn-primary"
                onClick={() => setSelectedEvent(null)}
              >
                View & Book Tickets
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
