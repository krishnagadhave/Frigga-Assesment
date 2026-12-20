export function LoadingState({ message = 'Loading Sahyadri trail data...' }) {
  return (
    <div className="status-box" role="status">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  );
}

export function EmptyState({ title, description, action }) {
  return (
    <div className="status-box">
      <h3 style={{ marginBottom: '0.35rem', color: 'var(--ink)' }}>{title}</h3>
      {description && <p style={{ maxWidth: '460px', margin: '0 auto 1rem' }}>{description}</p>}
      {action}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
      <span>{message}</span>
      {onRetry && (
        <button type="button" className="btn btn-outline btn-sm" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
