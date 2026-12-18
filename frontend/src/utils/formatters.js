export function formatCurrency(amount) {
  const num = Number(amount) || 0;
  if (num === 0) return 'Free';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [hStr, mStr] = timeStr.split(':');
  let h = parseInt(hStr, 10);
  const suffix = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${mStr} ${suffix}`;
}

export function isPastEvent(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateStr.split('-').map(Number);
  const eventDate = new Date(y, m - 1, d);
  return eventDate < today;
}

export function getLowestPrice(tiers = []) {
  if (!tiers.length) return 0;
  return Math.min(...tiers.map((t) => Number(t.price) || 0));
}

export function getTotalRemainingSeats(tiers = []) {
  return tiers.reduce((sum, t) => sum + Math.max(0, (t.totalSeats || 0) - (t.bookedSeats || 0)), 0);
}

export const FALLBACK_BANNER =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="420" viewBox="0 0 800 420">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E2022"/>
          <stop offset="100%" stop-color="#3A3F45"/>
        </linearGradient>
      </defs>
      <rect width="800" height="420" fill="url(#g)"/>
      <circle cx="680" cy="90" r="140" fill="#FF6B5B" fill-opacity="0.22"/>
      <circle cx="140" cy="340" r="110" fill="#FF6B5B" fill-opacity="0.14"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#FAF8F5" font-family="sans-serif" font-size="28" font-weight="700">EventMng</text>
    </svg>`
  );
