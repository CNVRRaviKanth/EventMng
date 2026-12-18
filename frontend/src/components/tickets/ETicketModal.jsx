import { Printer } from 'lucide-react';
import Modal from '../common/Modal';
import { generateQrMatrix } from '../../utils/qrGenerator';
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters';

export default function ETicketModal({ booking, event, user, isOpen, onClose }) {
  if (!booking || !event) return null;

  const matrix = generateQrMatrix(booking.bookingRef);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Your E-Ticket" maxWidth={520}>
      <div
        className="printable-ticket"
        style={{
          border: '2px dashed var(--color-charcoal)',
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          background: '#FFFFFF',
        }}
      >
        <div
          style={{
            background: 'var(--color-charcoal)',
            color: '#FAF8F5',
            padding: '16px 20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#FF6B5B', fontWeight: 700 }}>
              EventMng Official Pass
            </div>
            <h3 style={{ color: '#FFFFFF', fontSize: '1.15rem', marginTop: 2 }}>{event.title}</h3>
          </div>
          <span className="badge badge-coral">{booking.tierName}</span>
        </div>

        <div style={{ padding: 20, display: 'grid', gridTemplateColumns: '1fr auto', gap: 18, alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem' }}>
            <div>
              <span className="text-muted">Attendee: </span>
              <strong>{user?.name || 'Guest'}</strong>
            </div>
            <div>
              <span className="text-muted">Date & Time: </span>
              <strong>
                {formatDate(event.date)} · {formatTime(event.time)}
              </strong>
            </div>
            <div>
              <span className="text-muted">Venue: </span>
              <strong>
                {event.venue}, {event.location}
              </strong>
            </div>
            <div>
              <span className="text-muted">Tickets: </span>
              <strong>
                {booking.quantity}x {booking.tierName}
              </strong>
            </div>
            <div>
              <span className="text-muted">Total Paid: </span>
              <strong>{formatCurrency(booking.totalPaid)}</strong>
            </div>
            <div>
              <span className="text-muted">Booking Ref: </span>
              <code style={{ fontWeight: 700, color: 'var(--color-coral-active)' }}>
                {booking.bookingRef}
              </code>
            </div>
          </div>

          {/* SVG QR Code */}
          <div style={{ textAlign: 'center' }}>
            <svg
              width={116}
              height={116}
              viewBox={`0 0 ${matrix.length} ${matrix.length}`}
              style={{
                border: '6px solid #FFFFFF',
                background: '#FFFFFF',
                boxShadow: '0 0 0 1px var(--color-border)',
                borderRadius: 6,
              }}
            >
              {matrix.map((row, r) =>
                row.map((cell, c) =>
                  cell ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1E2022" /> : null
                )
              )}
            </svg>
            <div className="text-muted" style={{ fontSize: '0.7rem', marginTop: 4 }}>
              Scan at entry
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between mt-4 no-print" style={{ justifyContent: 'flex-end', gap: 10 }}>
        <button type="button" className="btn btn-outline" onClick={onClose}>
          Close
        </button>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> Print / Save PDF
        </button>
      </div>
    </Modal>
  );
}
