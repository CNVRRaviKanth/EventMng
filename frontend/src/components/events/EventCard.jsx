import { Link, useNavigate } from 'react-router-dom';
import { Calendar, Heart, MapPin, Share2, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  FALLBACK_BANNER,
  formatCurrency,
  formatShortDate,
  formatTime,
  getLowestPrice,
  getTotalRemainingSeats,
} from '../../utils/formatters';

export default function EventCard({ event, category, onShare }) {
  const { user, wishlistIds, toggleUserWishlist } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const isWishlisted = wishlistIds.includes(event.id);
  const lowestPrice = getLowestPrice(event.tiers);
  const seatsLeft = getTotalRemainingSeats(event.tiers);
  const rating = event.ratingSummary || { average: 0, count: 0 };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Please log in to save events to your wishlist.', 'info');
      navigate('/login');
      return;
    }
    try {
      const added = await toggleUserWishlist(event.id);
      showToast(added ? 'Added to wishlist' : 'Removed from wishlist', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleShare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onShare?.(event);
  };

  return (
    <article className="card event-card">
      <Link to={`/events/${event.id}`} className="event-card-media">
        <img
          src={event.bannerUrl || FALLBACK_BANNER}
          alt={event.title}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_BANNER;
          }}
        />
        <div className="event-card-overlay">
          <span
            className="badge"
            style={{
              background: 'rgba(30, 32, 34, 0.85)',
              color: '#FAF8F5',
              backdropFilter: 'blur(4px)',
            }}
          >
            {category?.name || 'Event'}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              className="circle-action"
              onClick={handleShare}
              aria-label="Share event"
              title="Share event"
            >
              <Share2 size={15} />
            </button>
            <button
              type="button"
              className={`circle-action ${isWishlisted ? 'wishlisted' : ''}`}
              onClick={handleWishlist}
              aria-label="Toggle wishlist"
              title={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            >
              <Heart size={15} fill={isWishlisted ? '#FF6B5B' : 'none'} />
            </button>
          </div>
        </div>
      </Link>

      <div className="card-body" style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 10 }}>
        <div className="flex items-center justify-between" style={{ fontSize: '0.8rem' }}>
          <span className="text-coral" style={{ fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <Calendar size={14} /> {formatShortDate(event.date)} · {formatTime(event.time)}
          </span>
          {rating.count > 0 && (
            <span className="flex items-center gap-1" style={{ gap: 4, fontWeight: 600 }}>
              <Star size={13} fill="#FF6B5B" color="#FF6B5B" /> {rating.average} ({rating.count})
            </span>
          )}
        </div>

        <Link to={`/events/${event.id}`}>
          <h3 style={{ fontSize: '1.08rem', lineHeight: 1.3 }}>{event.title}</h3>
        </Link>

        <div className="text-muted flex items-center gap-1" style={{ fontSize: '0.84rem', gap: 5 }}>
          <MapPin size={14} />
          <span>
            {event.venue}, {event.location}
          </span>
        </div>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: 12,
            borderTop: '1px solid var(--color-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--color-charcoal)' }}>
              {lowestPrice === 0 ? 'Free' : `From ${formatCurrency(lowestPrice)}`}
            </div>
            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
              {seatsLeft > 0 ? `${seatsLeft} seats left` : 'Sold out'}
            </div>
          </div>
          <Link to={`/events/${event.id}`} className="btn btn-sm btn-primary">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
