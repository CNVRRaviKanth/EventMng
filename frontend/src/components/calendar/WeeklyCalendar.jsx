import { formatTime } from '../../utils/formatters';

function toYMD(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function WeeklyCalendar({ currentDate, events, onSelectEvent }) {
  const startOfWeek = new Date(currentDate);
  startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

  const todayStr = toYMD(new Date());

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return {
      date: d,
      dateStr: toYMD(d),
      dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayNum: d.getDate(),
      monthName: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: 12,
      }}
    >
      {days.map((d) => {
        const dayEvents = events
          .filter((e) => e.date === d.dateStr)
          .sort((a, b) => a.time.localeCompare(b.time));
        const isToday = d.dateStr === todayStr;

        return (
          <div
            key={d.dateStr}
            className="card"
            style={{
              minHeight: 240,
              display: 'flex',
              flexDirection: 'column',
              borderColor: isToday ? 'var(--color-coral)' : 'var(--color-border)',
            }}
          >
            <div
              style={{
                padding: '10px 12px',
                background: isToday ? 'var(--color-coral)' : 'var(--color-charcoal)',
                color: '#FFFFFF',
                borderTopLeftRadius: 'var(--radius-lg)',
                borderTopRightRadius: 'var(--radius-lg)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{d.dayName}</span>
              <span style={{ fontSize: '0.82rem', opacity: 0.92 }}>
                {d.monthName} {d.dayNum}
              </span>
            </div>

            <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
              {dayEvents.length === 0 ? (
                <span className="text-muted" style={{ fontSize: '0.8rem', margin: 'auto 0', textAlign: 'center' }}>
                  No events
                </span>
              ) : (
                dayEvents.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => onSelectEvent(ev)}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--color-coral-tint)',
                      borderLeft: '3px solid var(--color-coral)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 3,
                    }}
                  >
                    <span style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--color-coral-active)' }}>
                      {formatTime(ev.time)}
                    </span>
                    <span style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--color-charcoal)' }}>
                      {ev.title}
                    </span>
                    <span className="text-muted" style={{ fontSize: '0.74rem' }}>
                      {ev.location}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
