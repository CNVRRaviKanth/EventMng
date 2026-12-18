export default function SimpleBarChart({ title, data = [], valueFormatter = (v) => v }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0));

  return (
    <div className="card card-body">
      <h3 style={{ fontSize: '1.05rem', marginBottom: 16 }}>{title}</h3>
      {data.length === 0 ? (
        <p className="text-muted" style={{ fontSize: '0.88rem' }}>
          No data available yet.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {data.map((item) => {
            const pct = Math.round(((Number(item.value) || 0) / maxVal) * 100);
            return (
              <div key={item.label}>
                <div
                  className="flex justify-between mb-1"
                  style={{ fontSize: '0.84rem', fontWeight: 600 }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
                    {item.label}
                  </span>
                  <span>{valueFormatter(item.value)}</span>
                </div>
                <div
                  style={{
                    height: 10,
                    background: 'var(--color-surface-warm)',
                    borderRadius: 999,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      background: item.color || 'var(--color-coral)',
                      borderRadius: 999,
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
