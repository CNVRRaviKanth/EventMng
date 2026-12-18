import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Upload } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import {
  createEvent,
  getCategories,
  getEventById,
  updateEvent,
  uploadEventBanner,
} from '../../services/eventService';
import { FALLBACK_BANNER } from '../../utils/formatters';

export default function EventFormPage({ onSaved }) {
  const { id } = useParams();
  const isEdit = Boolean(id);

  const { refreshNotifications } = useNotifications();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState('2027-01-30');
  const [time, setTime] = useState('18:00');
  const [endTime, setEndTime] = useState('22:00');
  const [location, setLocation] = useState('');
  const [venue, setVenue] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState('');

  const [tiers, setTiers] = useState([
    { name: 'Regular', price: 499, totalSeats: 100, bookedSeats: 0 },
    { name: 'Premium', price: 999, totalSeats: 40, bookedSeats: 0 },
    { name: 'VIP', price: 1999, totalSeats: 15, bookedSeats: 0 },
  ]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cats = await getCategories();
        if (!active) return;
        setCategories(cats);
        if (isEdit) {
          const ev = await getEventById(id);
          if (!active) return;
          setTitle(ev.title);
          setDescription(ev.description);
          setCategoryId(ev.categoryId);
          setDate(ev.date);
          setTime(ev.time);
          setEndTime(ev.endTime);
          setLocation(ev.location);
          setVenue(ev.venue);
          setBannerUrl(ev.bannerUrl || '');
          setBannerPreview(ev.bannerUrl || '');
          setTiers(ev.tiers);
        } else if (cats.length) {
          setCategoryId(cats[0].id);
        }
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, isEdit, showToast]);

  const handleBannerUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBannerFile(file);
    setBannerPreview(URL.createObjectURL(file));
  };

  const handleTierChange = (idx, field, val) => {
    setTiers((prev) =>
      prev.map((t, i) => (i === idx ? { ...t, [field]: Number(val) >= 0 ? Number(val) : 0 } : t))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        description,
        categoryId,
        date,
        time,
        endTime,
        location,
        venue,
        bannerUrl,
        tiers,
      };

      let savedEvent;
      if (isEdit) {
        savedEvent = await updateEvent(id, payload);
        showToast('Event updated successfully!', 'success');
      } else {
        savedEvent = await createEvent(payload);
        showToast('Event submitted for Admin approval!', 'success');
      }

      if (bannerFile && savedEvent?.id) {
        await uploadEventBanner(savedEvent.id, bannerFile);
      }

      await refreshNotifications();
      onSaved?.();
      navigate('/organizer/events');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-muted">Loading event form...</p>;
  }

  return (
    <div style={{ maxWidth: 820 }}>
      <Link to="/organizer/events" className="btn btn-ghost btn-sm mb-4">
        <ArrowLeft size={16} /> Back to My Events
      </Link>

      <h1 style={{ fontSize: '1.65rem', marginBottom: 6 }}>
        {isEdit ? 'Edit Event' : 'Create New Event'}
      </h1>
      <p className="text-muted mb-6" style={{ fontSize: '0.9rem' }}>
        {isEdit
          ? 'Update event details, banner, or ticket tier pricing.'
          : 'Configure your event details and ticket tiers. New events go to Admin review.'}
      </p>

      <form onSubmit={handleSubmit} className="card card-body">
        <div className="form-group">
          <label className="form-label">Event Title</label>
          <input
            type="text"
            className="form-input"
            placeholder="e.g., Summer Synthwave Night"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">City / Location</label>
            <input
              type="text"
              className="form-input"
              placeholder="Bengaluru"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Venue Name</label>
          <input
            type="text"
            className="form-input"
            placeholder="UB City Skydeck Lounge"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            required
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Start Time</label>
            <input
              type="time"
              className="form-input"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">End Time</label>
            <input
              type="time"
              className="form-input"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea
            className="form-textarea"
            placeholder="Tell attendees what to expect..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>

        {/* Banner Upload */}
        <div className="form-group">
          <label className="form-label">Event Banner (Image URL or File Upload)</label>
          <div className="flex gap-2 mb-2" style={{ flexWrap: 'wrap' }}>
            <input
              type="url"
              className="form-input"
              style={{ flex: 1, minWidth: 220 }}
              placeholder="https://images.unsplash.com/..."
              value={bannerUrl}
              onChange={(e) => {
                setBannerUrl(e.target.value);
                setBannerPreview(e.target.value);
                setBannerFile(null);
              }}
            />
            <label className="btn btn-outline">
              <Upload size={16} /> Upload Image
              <input
                type="file"
                accept="image/*"
                onChange={handleBannerUpload}
                style={{ display: 'none' }}
              />
            </label>
          </div>
          {bannerPreview && (
            <img
              src={bannerPreview}
              alt="Banner preview"
              style={{ width: '100%', height: 170, objectFit: 'cover', borderRadius: 10 }}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_BANNER;
              }}
            />
          )}
        </div>

        {/* Ticket Tiers */}
        <div className="mb-6">
          <h3 style={{ fontSize: '1.08rem', marginBottom: 10 }}>Ticket Tiers & Pricing</h3>
          <div style={{ display: 'grid', gap: 10 }}>
            {tiers.map((t, idx) => (
              <div
                key={t.name}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr 1fr',
                  gap: 12,
                  padding: 12,
                  background: 'var(--color-surface-warm)',
                  borderRadius: 10,
                  alignItems: 'center',
                }}
              >
                <div>
                  <strong>{t.name}</strong>
                  {t.bookedSeats > 0 && (
                    <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                      {t.bookedSeats} already booked
                    </div>
                  )}
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    className="form-input"
                    value={t.price}
                    onChange={(e) => handleTierChange(idx, 'price', e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" style={{ fontSize: '0.75rem' }}>
                    Total Seats
                  </label>
                  <input
                    type="number"
                    min={Math.max(1, t.bookedSeats || 0)}
                    className="form-input"
                    value={t.totalSeats}
                    onChange={(e) => handleTierChange(idx, 'totalSeats', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between" style={{ justifyContent: 'flex-end', gap: 10 }}>
          <Link to="/organizer/events" className="btn btn-outline">
            Cancel
          </Link>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Submit Event'}
          </button>
        </div>
      </form>
    </div>
  );
}
