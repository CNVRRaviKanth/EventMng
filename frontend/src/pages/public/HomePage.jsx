import { useEffect, useMemo, useState } from 'react';
import { CalendarX, Search, SlidersHorizontal, X } from 'lucide-react';
import EventCard from '../../components/events/EventCard';
import ShareModal from '../../components/events/ShareModal';
import EmptyState from '../../components/common/EmptyState';
import { getCategories, getFilteredEvents } from '../../services/eventService';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [allLocations, setAllLocations] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [location, setLocation] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date_asc');
  const [shareEvent, setShareEvent] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [cats, allEv] = await Promise.all([getCategories(), getFilteredEvents()]);
        if (!active) return;
        setCategories(cats);
        setAllLocations(Array.from(new Set(allEv.map((e) => e.location))).sort());
      } catch {
        // handled by filter effect
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (async () => {
      try {
        const data = await getFilteredEvents({
          keyword,
          categoryId,
          location,
          dateFrom,
          priceFilter,
          sortBy,
        });
        if (active) setEvents(data);
      } catch {
        if (active) setEvents([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [keyword, categoryId, location, dateFrom, priceFilter, sortBy]);

  const locations = useMemo(() => allLocations, [allLocations]);

  const hasActiveFilters =
    keyword || categoryId !== 'all' || location !== 'all' || dateFrom || priceFilter !== 'all';

  const clearFilters = () => {
    setKeyword('');
    setCategoryId('all');
    setLocation('all');
    setDateFrom('');
    setPriceFilter('all');
    setSortBy('date_asc');
  };

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container">
          <span className="badge badge-coral mb-4" style={{ display: 'inline-flex', marginBottom: 14 }}>
            Curated Live Experiences
          </span>
          <h1>Discover & book unforgettable events near you.</h1>
          <p>
            Explore concerts, tech summits, workshops, and food tastings—or host your own with
            real-time ticket management.
          </p>

          <form
            className="hero-search"
            onSubmit={(e) => {
              e.preventDefault();
            }}
          >
            <div className="flex items-center gap-2" style={{ flex: 1, paddingLeft: 8 }}>
              <Search size={18} color="#8A9096" />
              <input
                type="text"
                placeholder="Search events, venues, or cities..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Search Events
            </button>
          </form>
        </div>
      </section>

      {/* Filters & Event Grid */}
      <section className="container" style={{ paddingTop: 32 }}>
        {/* Category Pills */}
        <div className="flex gap-2 mb-4" style={{ flexWrap: 'wrap' }}>
          <button
            className={`btn btn-sm ${categoryId === 'all' ? 'btn-dark' : 'btn-outline'}`}
            onClick={() => setCategoryId('all')}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              className={`btn btn-sm ${categoryId === cat.id ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setCategoryId(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div
          className="card mb-6"
          style={{
            padding: '14px 18px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
            gap: 12,
            alignItems: 'end',
          }}
        >
          <div>
            <label className="form-label" style={{ fontSize: '0.78rem' }}>
              Location
            </label>
            <select
              className="form-select"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            >
              <option value="all">All Cities</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.78rem' }}>
              From Date
            </label>
            <input
              type="date"
              className="form-input"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
            />
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.78rem' }}>
              Price Range
            </label>
            <select
              className="form-select"
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
            >
              <option value="all">Any Price</option>
              <option value="free">Free</option>
              <option value="under500">Under ₹500</option>
              <option value="500plus">₹500 & above</option>
            </select>
          </div>

          <div>
            <label className="form-label" style={{ fontSize: '0.78rem' }}>
              Sort By
            </label>
            <select className="form-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date_asc">Date: Soonest</option>
              <option value="date_desc">Date: Latest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating_desc">Top Rated</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button type="button" className="btn btn-outline" onClick={clearFilters}>
              <X size={16} /> Clear Filters
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 style={{ fontSize: '1.35rem', display: 'flex', alignItems: 'center', gap: 8 }}>
            <SlidersHorizontal size={18} color="#FF6B5B" />
            Upcoming & Featured Events
          </h2>
          <span className="text-muted" style={{ fontSize: '0.9rem', fontWeight: 600 }}>
            {events.length} {events.length === 1 ? 'event' : 'events'} found
          </span>
        </div>

        {loading ? (
          <div className="card card-body" style={{ textAlign: 'center', padding: 40 }}>
            <p className="text-muted">Loading events...</p>
          </div>
        ) : events.length === 0 ? (
          <EmptyState
            icon={CalendarX}
            title="No matching events found"
            description="Try adjusting your search keywords, city, or price range to discover more events."
            action={
              <button className="btn btn-primary" onClick={clearFilters}>
                Reset All Filters
              </button>
            }
          />
        ) : (
          <div className="events-grid">
            {events.map((ev) => (
              <EventCard
                key={ev.id}
                event={ev}
                category={categories.find((c) => c.id === ev.categoryId)}
                onShare={setShareEvent}
              />
            ))}
          </div>
        )}
      </section>

      <ShareModal event={shareEvent} isOpen={!!shareEvent} onClose={() => setShareEvent(null)} />
    </div>
  );
}
