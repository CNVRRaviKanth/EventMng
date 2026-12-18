import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CreditCard, Lock, Smartphone, Tag, Wallet } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { useToast } from '../../context/ToastContext';
import { createBooking, validateCoupon } from '../../services/bookingService';
import { getEventById } from '../../services/eventService';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';

export default function CheckoutPage() {
  const { eventId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { refreshNotifications } = useNotifications();
  const { showToast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const [tierName, setTierName] = useState(location.state?.tierName || 'Regular');
  const [quantity, setQuantity] = useState(location.state?.quantity || 1);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponMsg, setCouponMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [payMethod, setPayMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    getEventById(eventId)
      .then((ev) => {
        if (!active) return;
        setEvent(ev);
        if (!location.state?.tierName && ev?.tiers?.length) {
          setTierName(ev.tiers[0].name);
        }
      })
      .catch(() => {
        if (active) setEvent(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [eventId, location.state?.tierName]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <p className="text-muted">Loading checkout...</p>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
        <h2>Event not found</h2>
        <Link to="/" className="btn btn-primary mt-4">
          Back to Explore
        </Link>
      </div>
    );
  }

  const tier = event.tiers.find((t) => t.name === tierName) || event.tiers[0];
  const remaining = tier ? Math.max(0, tier.totalSeats - tier.bookedSeats) : 0;
  const subtotal = Number(((tier?.price || 0) * quantity).toFixed(2));
  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const total = Math.max(0, Number((subtotal - discount).toFixed(2)));

  const handleApplyCoupon = async () => {
    try {
      const res = await validateCoupon(couponInput, subtotal);
      setCouponMsg(res.message);
      if (res.valid) {
        setAppliedCoupon(res);
        showToast(res.message, 'success');
      } else {
        setAppliedCoupon(null);
        showToast(res.message, 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setSubmitting(true);
    const cleanDigits = cardNumber.replace(/\s+/g, '');
    const methodLabel =
      payMethod === 'card'
        ? `Card •••• ${cleanDigits.slice(-4) || 'XXXX'}`
        : payMethod === 'upi'
        ? `UPI (${upiId.trim()})`
        : 'EventMng Wallet';

    const res = await createBooking({
      eventId: event.id,
      tierName: tier.name,
      quantity,
      couponCode: appliedCoupon ? appliedCoupon.code : '',
      paymentMethod: methodLabel,
    });
    setSubmitting(false);

    if (!res.ok) {
      showToast(res.error, 'error');
      return;
    }

    await refreshNotifications();
    showToast(`Booking ${res.booking.bookingRef} confirmed!`, 'success');
    navigate('/bookings', { state: { highlightBookingId: res.booking.id } });
  };

  return (
    <div className="container" style={{ paddingTop: 28, paddingBottom: 48, maxWidth: 960 }}>
      <Link to={`/events/${event.id}`} className="btn btn-ghost btn-sm mb-4">
        <ArrowLeft size={16} /> Back to Event
      </Link>

      <h1 style={{ fontSize: '1.75rem', marginBottom: 22 }}>Checkout & Payment</h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 24,
          alignItems: 'start',
        }}
      >
        {/* Payment Form */}
        <form onSubmit={handleCheckout} className="card card-body">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>1. Ticket Selection</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12, marginBottom: 18 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Tier</label>
              <select
                className="form-select"
                value={tier.name}
                onChange={(e) => {
                  setTierName(e.target.value);
                  setAppliedCoupon(null);
                  setCouponMsg('');
                }}
              >
                {event.tiers.map((t) => (
                  <option key={t.name} value={t.name} disabled={t.totalSeats - t.bookedSeats <= 0}>
                    {t.name} ({formatCurrency(t.price)})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Qty (max {Math.min(10, remaining)})</label>
              <input
                type="number"
                min={1}
                max={Math.max(1, Math.min(10, remaining))}
                className="form-input"
                value={quantity}
                onChange={(e) => {
                  setQuantity(Math.max(1, Number(e.target.value) || 1));
                  setAppliedCoupon(null);
                  setCouponMsg('');
                }}
              />
            </div>
          </div>

          <h2 style={{ fontSize: '1.15rem', marginBottom: 12 }}>2. Payment Method</h2>
          <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${payMethod === 'card' ? 'btn-dark' : 'btn-outline'}`}
              onClick={() => setPayMethod('card')}
            >
              <CreditCard size={15} /> Card
            </button>
            <button
              type="button"
              className={`btn btn-sm ${payMethod === 'upi' ? 'btn-dark' : 'btn-outline'}`}
              onClick={() => setPayMethod('upi')}
            >
              <Smartphone size={15} /> UPI
            </button>
            <button
              type="button"
              className={`btn btn-sm ${payMethod === 'wallet' ? 'btn-dark' : 'btn-outline'}`}
              onClick={() => setPayMethod('wallet')}
            >
              <Wallet size={15} /> Wallet
            </button>
          </div>

          {payMethod === 'card' && (
            <>
              <div className="form-group">
                <label className="form-label">Card Number</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Expiry</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="MM/YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">CVC</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="123"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    required
                  />
                </div>
              </div>
            </>
          )}

          {payMethod === 'upi' && (
            <div className="form-group">
              <label className="form-label">UPI ID</label>
              <input
                type="text"
                className="form-input"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                required
              />
            </div>
          )}

          {payMethod === 'wallet' && (
            <div
              className="mb-4"
              style={{
                padding: 12,
                borderRadius: 8,
                background: 'var(--color-surface-warm)',
                fontSize: '0.88rem',
              }}
            >
              Simulated instant payment using your EventMng wallet balance.
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary btn-lg mt-2"
            style={{ width: '100%' }}
            disabled={remaining < quantity || submitting}
          >
            <Lock size={16} />{' '}
            {submitting ? 'Processing...' : `Pay ${formatCurrency(total)} & Confirm Booking`}
          </button>
        </form>

        {/* Order Summary & Coupons */}
        <aside className="card card-body">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 12 }}>Order Summary</h2>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{event.title}</div>
            <div className="text-muted" style={{ fontSize: '0.84rem', marginTop: 4 }}>
              {formatDate(event.date)} · {formatTime(event.time)}
            </div>
            <div className="text-muted" style={{ fontSize: '0.84rem' }}>
              {event.venue}, {event.location}
            </div>
          </div>

          <div
            style={{
              padding: '12px 0',
              borderTop: '1px solid var(--color-border)',
              borderBottom: '1px solid var(--color-border)',
              marginBottom: 14,
            }}
          >
            <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Tag size={14} color="#FF6B5B" /> Discount Coupon
            </label>
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                className="form-input"
                placeholder="Try WELCOME10 or VIP20"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
              />
              <button type="button" className="btn btn-dark" onClick={handleApplyCoupon}>
                Apply
              </button>
            </div>
            {couponMsg && (
              <div
                style={{
                  fontSize: '0.8rem',
                  marginTop: 6,
                  color: appliedCoupon ? 'var(--color-success)' : 'var(--color-danger)',
                  fontWeight: 600,
                }}
              >
                {couponMsg}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.92rem' }}>
            <div className="flex justify-between">
              <span className="text-muted">
                {quantity}x {tier.name} Ticket
              </span>
              <span>{formatCurrency(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount ({appliedCoupon.code})</span>
                <span>-{formatCurrency(discount)}</span>
              </div>
            )}
            <div
              className="flex justify-between mt-2"
              style={{
                paddingTop: 10,
                borderTop: '1px solid var(--color-border)',
                fontSize: '1.15rem',
                fontWeight: 800,
              }}
            >
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
