export default function Loader({ label = 'Loading…' }) {
  return (
    <div className="d-flex align-items-center justify-content-center py-5 gap-2 text-secondary">
      <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
