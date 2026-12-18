import { Star } from 'lucide-react';

export default function StarRating({ value = 0, onChange = null, size = 16 }) {
  const stars = [1, 2, 3, 4, 5];
  return (
    <div className="flex items-center gap-1" style={{ gap: 3 }}>
      {stars.map((s) => {
        const filled = s <= Math.round(value);
        return (
          <button
            key={s}
            type="button"
            disabled={!onChange}
            onClick={() => onChange?.(s)}
            style={{
              cursor: onChange ? 'pointer' : 'default',
              display: 'inline-flex',
              padding: 0,
            }}
            aria-label={`Rate ${s} stars`}
          >
            <Star
              size={size}
              fill={filled ? '#FF6B5B' : 'none'}
              color={filled ? '#FF6B5B' : '#C5BFB6'}
            />
          </button>
        );
      })}
    </div>
  );
}
