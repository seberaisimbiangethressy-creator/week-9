// Skeletons share dimensions with the real components through the SAME CSS
// classes/variables (.card, .card-img, .grid), so nothing jumps on arrival.
// aria-hidden: screen readers get the status text from <StatusAnnouncer>, not
// from 12 meaningless grey boxes.

export function ProductCardSkeleton() {
  return (
    <div className="card skeleton-card" aria-hidden="true">
      <div className="card-img skeleton" />
      <div className="card-body">
        <div className="skeleton line" style={{ width: "80%" }} />
        <div className="skeleton line" style={{ width: "35%" }} />
        <div className="skeleton btn-skel" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ProductDetailsSkeleton() {
  return (
    <div className="details" aria-hidden="true">
      <div className="details-img skeleton" />
      <div className="details-body">
        <div className="skeleton line lg" style={{ width: "70%" }} />
        <div className="skeleton line" style={{ width: "25%" }} />
        <div className="skeleton line" style={{ width: "100%" }} />
        <div className="skeleton line" style={{ width: "95%" }} />
        <div className="skeleton line" style={{ width: "60%" }} />
        <div className="skeleton btn-skel" />
      </div>
    </div>
  );
}
