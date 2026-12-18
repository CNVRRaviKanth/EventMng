export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div
      className="card"
      style={{
        padding: '44px 24px',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 10,
      }}
    >
      {Icon && (
        <div
          style={{
            width: 54,
            height: 54,
            borderRadius: '50%',
            background: 'var(--color-coral-tint)',
            color: 'var(--color-coral-active)',
            display: 'grid',
            placeItems: 'center',
            marginBottom: 4,
          }}
        >
          <Icon size={24} />
        </div>
      )}
      <h3 style={{ fontSize: '1.15rem' }}>{title}</h3>
      {description && (
        <p className="text-muted" style={{ maxWidth: 420, fontSize: '0.92rem' }}>
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
