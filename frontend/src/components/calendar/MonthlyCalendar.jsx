function toYMD(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function MonthlyCalendar({ currentDate, events, onSelectEvent }) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const today = new Date();
  const todayStr = toYMD(today.getFullYear(), today.getMonth(), today.getDate());

  const cells = [];

  // Leading days from previous month
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    cells.push({
      day: d,
      dateStr: toYMD(prevYear, prevMonth, d),
      outside: true,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      day: d,
      dateStr: toYMD(year, month, d),
      outside: false,
    });
  }

  // Trailing days
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const needed = 7 - remainder;
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    for (let d = 1; d <= needed; d++) {
      cells.push({
        day: d,
        dateStr: toYMD(nextYear, nextMonth, d),
        outside: true,
      });
    }
  }

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="calendar-grid">
      {weekdays.map((day) => (
        <div key={day} className="calendar-day-header">
          {day}
        </div>
      ))}
      {cells.map((cell) => {
        const dayEvents = events.filter((e) => e.date === cell.dateStr);
        const isToday = cell.dateStr === todayStr;
        return (
          <div
            key={cell.dateStr}
            className={`calendar-cell ${cell.outside ? 'outside' : ''} ${isToday ? 'today' : ''}`}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '0.8rem',
                fontWeight: isToday ? 800 : 600,
                color: isToday ? 'var(--color-coral-active)' : 'inherit',
              }}
            >
              <span>{cell.day}</span>
              {isToday && (
                <span
                  style={{
                    fontSize: '0.65rem',
                    background: 'var(--color-coral)',
                    color: '#fff',
                    padding: '1px 5px',
                    borderRadius: 4,
                  }}
                >
                  Today
                </span>
              )}
            </div>
            {dayEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                className="calendar-event-pill"
                onClick={() => onSelectEvent(ev)}
                title={ev.title}
              >
                {ev.time} {ev.title}
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}
