export default function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="bc-empty">
      {Icon && <Icon size={40} strokeWidth={1.5} aria-hidden="true" />}
      <div className="fw-semibold" style={{ color: 'var(--bc-text)' }}>{title}</div>
      {message && <div className="small mt-1">{message}</div>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
