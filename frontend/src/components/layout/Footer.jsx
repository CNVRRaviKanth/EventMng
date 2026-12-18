import { Link } from 'react-router-dom';
import { Ticket } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer no-print">
      <div className="container">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div className="flex items-center gap-2">
            <span className="brand-mark" style={{ width: 28, height: 28 }}>
              <Ticket size={15} />
            </span>
            <strong style={{ color: '#FFFFFF', fontFamily: 'var(--font-display)' }}>EventMng</strong>
            <span style={{ fontSize: '0.85rem', marginLeft: 8 }}>
              Discover, book, and organize memorable events.
            </span>
          </div>
          <div className="flex items-center gap-4" style={{ fontSize: '0.85rem' }}>
            <Link to="/">Explore Events</Link>
            <Link to="/calendar">Calendar</Link>
            <Link to="/login">Sign In</Link>
          </div>
        </div>
        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: '1px solid var(--color-charcoal-light)',
            fontSize: '0.8rem',
            color: '#8E959D',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <span>© {new Date().getFullYear()} EventMng Platform. Frontend Phase (localStorage).</span>
          <span>Palette: Charcoal · Coral · Warm White</span>
        </div>
      </div>
    </footer>
  );
}
