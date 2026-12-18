import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Flag,
  Heart,
  MapPin,
  Minus,
  Plus,
  Share2,
  Ticket,
  User,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  addReview,
  getCategories,
  getEventById,
  getReviewsByEvent,
} from '../../services/eventService';
import StarRating from '../../components/common/StarRating';
import ShareModal from '../../components/events/ShareModal';
import ReportModal from '../../components/events/ReportModal';
import {
  FALLBACK_BANNER,
  formatCurrency,
  formatDate,
  formatTime,
  isPastEvent,
} from '../../utils/formatters';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, wishlistIds, toggleUserWishlist } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTierName, setSelectedTierName] = useState('Regular');
  const [quantity, setQuantity] = useState(1);
  const [shareOpen, setShareOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  const [ratingInput, setRatingInput] = useState(5);
  const [commentInput, setCommentInput] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const [ev, cats, revs] = await Promise.all([
          getEventById(id),
          getCategories(),
          getReviewsByEvent(id),
        ]);
        if (!active) return;
        setEvent(ev);
        setCategories(cats);
        setReviews(revs);
        if (ev?.tiers?.length) {
          setSelectedTierName(ev.tiers[0].name);
        }
      } catch {
        if (active) setEvent(null);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <p className="text-muted">Loading event details...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2>Event not found</h2>
        <p className="text-muted mt-2 mb-4">This event may have been removed.</p>
        <Link to="/" className="btn btn-primary">
          Back to Explore
        </Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === event.categoryId);
  const ratingSummary = event.ratingSummary || { average: 0, count: 0 };
  const isWishlisted = wishlistIds.includes(event.id);
  const past = isPastEvent(event.date);

  const selectedTier = event.tiers.find((t) => t.name === selectedTierName) || event.tiers[0];
  const remainingSeats = selectedTier
    ? Math.max(0, selectedTier.totalSeats - selectedTier.bookedSeats)
    : 0;

  const handleBookNow = () => {
    if (!user) {
      showToast('Please log in to book tickets.', 'info');
      navigate('/login', { state: { from: `/events/${event.id}` } });
      return;
    }
    if (event.status !== 'approved') {
      showToast('This event is not currently open for booking.', 'error');
      return;
    }
    if (remainingSeats < quantity) {
      showToast('Not enough seats available for this tier.', 'error');
      return;
    }
    navigate(`/checkout/${event.id}`, {
      state: { tierName: selectedTier.name, quantity },
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      showToast('Please log in to submit a review.', 'info');
      return;
    }
    if (!commentInput.trim()) return;
    try {
      await addReview({
        eventId: event.id,
        rating: ratingInput,
        comment: commentInput,
      });
      const [revs, refreshed] = await Promise.all([
        getReviewsByEvent(event.id),
        getEventById(event.id),
      ]);
      setReviews(revs);
      setEvent(refreshed);
      setCommentInput('');
      showToast('Thank you! Your review has been posted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 40 }}>
      <Link to="/" className="btn btn-ghost btn-sm mb-4">
        <ArrowLeft size={16} /> Back to Events
      </Link>

      {/* Banner */}
      <div
        className="card mb-6"
        style={{ overflow: 'hidden', position: 'relative', maxHeight: 390 }}
      >
        <img
          src={event.bannerUrl || FALLBACK_BANNER}
          alt={event.title}
          style={{ width: '100%', height: 380, objectFit: 'cover' }}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_BANNER;
          }}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: 28,
          alignItems: 'start',
        }}
      >
        {/* Left Details */}
        <div style={{ gridColumn: 'span 1' }}>
          <div className="flex items-center gap-2 mb-3" style={{ flexWrap: 'wrap' }}>
            <span className="badge badge-coral">{category?.name || 'Event'}</span>
            {event.status !== 'approved' && (
              <span className="badge badge-warning">Status: {event.status}</span>
            )}
            {past && <span className="badge badge-warm">Past Event</span>}
          </div>

          <h1 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.2rem)', marginBottom: 14 }}>
            {event.title}
          </h1>

          <div className="flex items-center gap-4 mb-6" style={{ flexWrap: 'wrap' }}>
            <div className="flex items-center gap-2">
              <StarRating value={ratingSummary.average} size={17} />
              <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                {ratingSummary.count > 0
                  ? `${ratingSummary.average} (${ratingSummary.count} reviews)`
                  : 'No reviews yet'}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={async () => {
                  if (!user) {
                    showToast('Log in to save to wishlist.', 'info');
                    return;
                  }
                  const added = await toggleUserWishlist(event.id);
                  showToast(added ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
                }}
              >
                <Heart size={15} fill={isWishlisted ? '#FF6B5B' : 'none'} color={isWishlisted ? '#FF6B5B' : 'currentColor'} />
                {isWishlisted ? 'Saved' : 'Save'}
              </button>
              <button type="button" className="btn btn-sm btn-outline" onClick={() => setShareOpen(true)}>
                <Share2 size={15} /> Share
              </button>
              <button type="button" className="btn btn-sm btn-ghost text-danger" onClick={() => setReportOpen(true)}>
                <Flag size={15} /> Report
              </button>
            </div>
          </div>

          {/* Info Grid */}
          <div className="card card-body mb-6" style={{ display: 'grid', gap: 14 }}>
            <div className="flex items-center gap-3">
              <Calendar size={19} color="#FF6B5B" />
              <div>
                <div style={{ fontWeight: 600 }}>{formatDate(event.date)}</div>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>
                  {formatTime(event.time)} – {formatTime(event.endTime)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin size={19} color="#FF6B5B" />
              <div>
                <div style={{ fontWeight: 600 }}>{event.venue}</div>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>{event.location}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <User size={19} color="#FF6B5B" />
              <div>
                <div style={{ fontWeight: 600 }}>
                  Organized by {event.organizerName || 'EventMng Host'}
                </div>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>Verified Organizer</div>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 style={{ fontSize: '1.25rem', marginBottom: 10 }}>About this event</h2>
            <p style={{ color: 'var(--color-text-muted)', lineHeight: 1.7 }}>{event.description}</p>
          </div>

          {/* Reviews Section */}
          <div className="card card-body">
            <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>Reviews & Ratings</h2>

            {user && (
              <form
                onSubmit={handleReviewSubmit}
                style={{
                  padding: 14,
                  background: 'var(--color-surface-warm)',
                  borderRadius: 'var(--radius-md)',
                  marginBottom: 18,
                }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Leave a Review</span>
                  <StarRating value={ratingInput} onChange={setRatingInput} size={18} />
                </div>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: 72, marginBottom: 10 }}
                  placeholder="Share your thoughts about this event..."
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-sm btn-dark">
                  Post Review
                </button>
              </form>
            )}

            {reviews.length === 0 ? (
              <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                No reviews yet. Be the first to share your feedback!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    style={{
                      paddingBottom: 12,
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <strong>{rev.userName}</strong>
                      <StarRating value={rev.rating} size={14} />
                    </div>
                    <p className="text-muted" style={{ fontSize: '0.9rem' }}>
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Ticket Booking Box */}
        <aside className="card card-body" style={{ position: 'sticky', top: 88 }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Ticket size={20} color="#FF6B5B" /> Select Tickets
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
            {event.tiers.map((tier) => {
              const left = Math.max(0, tier.totalSeats - tier.bookedSeats);
              const active = tier.name === selectedTier?.name;
              return (
                <button
                  key={tier.name}
                  type="button"
                  disabled={left === 0}
                  onClick={() => {
                    setSelectedTierName(tier.name);
                    setQuantity(1);
                  }}
                  style={{
                    textAlign: 'left',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: active ? '2px solid var(--color-coral)' : '1px solid var(--color-border-strong)',
                    background: active ? 'var(--color-coral-tint)' : 'var(--color-surface)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    opacity: left === 0 ? 0.55 : 1,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{tier.name}</div>
                    <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                      {left > 0 ? `${left} seats available` : 'Sold Out'}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                    {formatCurrency(tier.price)}
                  </div>
                </button>
              );
            })}
          </div>

          {selectedTier && (
            <>
              <div className="flex items-center justify-between mb-4">
                <span style={{ fontWeight: 600 }}>Quantity</span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus size={14} />
                  </button>
                  <strong style={{ minWidth: 20, textAlign: 'center' }}>{quantity}</strong>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline"
                    onClick={() => setQuantity((q) => Math.min(remainingSeats, Math.min(10, q + 1)))}
                    disabled={quantity >= remainingSeats || quantity >= 10}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  padding: '12px 0',
                  borderTop: '1px solid var(--color-border)',
                  borderBottom: '1px solid var(--color-border)',
                  marginBottom: 16,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span className="text-muted">Subtotal</span>
                <strong style={{ fontSize: '1.25rem' }}>
                  {formatCurrency(selectedTier.price * quantity)}
                </strong>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-lg"
                style={{ width: '100%' }}
                disabled={remainingSeats === 0 || past || event.status !== 'approved'}
                onClick={handleBookNow}
              >
                <Clock size={18} />
                {past
                  ? 'Event Ended'
                  : remainingSeats === 0
                  ? 'Sold Out'
                  : 'Proceed to Checkout'}
              </button>
            </>
          )}
        </aside>
      </div>

      <ShareModal event={event} isOpen={shareOpen} onClose={() => setShareOpen(false)} />
      <ReportModal event={event} isOpen={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
