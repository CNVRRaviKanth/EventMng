import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getCategories, getFilteredEvents } from '../../services/eventService';
import EventCard from '../../components/events/EventCard';
import ShareModal from '../../components/events/ShareModal';
import EmptyState from '../../components/common/EmptyState';

export default function WishlistPage() {
  const { wishlistIds } = useAuth();
  const [categories, setCategories] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [shareEvent, setShareEvent] = useState(null);

  useEffect(() => {
    Promise.all([getCategories(), getFilteredEvents()])
      .then(([cats, evs]) => {
        setCategories(cats);
        setAllEvents(evs);
      })
      .catch(() => {});
  }, []);

  const savedEvents = allEvents.filter((e) => wishlistIds.includes(e.id));

  return (
    <div className="container" style={{ paddingTop: 32, paddingBottom: 48 }}>
      <h1 style={{ fontSize: '1.75rem', marginBottom: 6 }}>Saved Wishlist</h1>
      <p className="text-muted mb-6" style={{ fontSize: '0.92rem' }}>
        Events you&apos;ve bookmarked for later.
      </p>

      {savedEvents.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any event card to save it here for quick access."
          action={
            <Link to="/" className="btn btn-primary">
              Discover Events
            </Link>
          }
        />
      ) : (
        <div className="events-grid">
          {savedEvents.map((ev) => (
            <EventCard
              key={ev.id}
              event={ev}
              category={categories.find((c) => c.id === ev.categoryId)}
              onShare={setShareEvent}
            />
          ))}
        </div>
      )}

      <ShareModal event={shareEvent} isOpen={!!shareEvent} onClose={() => setShareEvent(null)} />
    </div>
  );
}
