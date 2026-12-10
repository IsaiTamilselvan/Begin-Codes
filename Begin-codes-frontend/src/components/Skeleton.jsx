export function Skeleton({ style }) {
  return <div className="bc-skeleton" style={style} aria-hidden="true" />;
}

export function SkeletonList({ rows = 5 }) {
  return (
    <div className="d-flex flex-column gap-3" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} style={{ height: '52px', width: '100%' }} />
      ))}
    </div>
  );
}

export function SkeletonStats() {
  return (
    <div className="row g-3 mb-4" aria-hidden="true">
      {Array.from({ length: 2 }, (_, i) => (
        <div className="col-6 col-md-3" key={i}>
          <Skeleton style={{ height: '84px', width: '100%' }} />
        </div>
      ))}
    </div>
  );
}
