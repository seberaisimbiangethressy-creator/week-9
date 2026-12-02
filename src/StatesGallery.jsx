import { useState } from "react";
import { ProductGrid } from "./components/ProductGrid";
import { ProductGridSkeleton } from "./components/Skeletons";
import { ErrorState, EmptyState, StaleBanner } from "./components/States";
import { ApiError } from "./api/products";
import "./styles.css";

// Static fixtures: every state of the product grid, forced, no network.
const FIXTURE = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  title: `Sample product ${i + 1}`,
  price: 19.99 + i * 5,
  thumbnail:
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='240' height='180'><rect width='100%' height='100%' fill='%23e6e9f2'/><text x='50%' y='50%' text-anchor='middle' fill='%23667' font-family='sans-serif' font-size='18'>Product ${i + 1}</text></svg>`,
    ),
}));

const noop = () => {};

const STATES = {
  idle: () => <div className="grid-placeholder" />,
  loading: () => <ProductGridSkeleton />,
  success: () => <ProductGrid products={FIXTURE} onAdd={noop} />,
  refreshing: () => (
    <>
      <div className="spinner-slot">
        <span className="spinner" /> Updating…
      </div>
      <ProductGrid products={FIXTURE} onAdd={noop} refreshing />
    </>
  ),
  "error-offline": () => (
    <ErrorState error={new ApiError("offline")} onRetry={noop} />
  ),
  "error-server": () => (
    <ErrorState
      error={new ApiError("server", 500)}
      onRetry={noop}
      onSecondary={noop}
      secondaryLabel="Show all products"
    />
  ),
  "error-stale (partial failure)": () => (
    <>
      <StaleBanner onRetry={noop} />
      <ProductGrid products={FIXTURE} onAdd={noop} />
    </>
  ),
  "empty (no results)": () => (
    <EmptyState
      kind="search"
      query="xyzzy"
      actionLabel="Clear search"
      onAction={noop}
    />
  ),
  "empty (cart)": () => <EmptyState kind="cart" />,
  "empty (done)": () => <EmptyState kind="done" />,
};

export default function StatesGallery() {
  const names = Object.keys(STATES);
  const [active, setActive] = useState(names[0]);
  const Active = STATES[active];
  return (
    <div className="app">
      <h1>States gallery</h1>
      <nav className="gallery-nav" aria-label="States">
        {names.map((n) => (
          <button
            key={n}
            className={`btn ${n === active ? "" : "btn-ghost"}`}
            aria-pressed={n === active}
            onClick={() => setActive(n)}
          >
            {n}
          </button>
        ))}
      </nav>
      <h2 className="gallery-title">{active}</h2>
      <Active />
    </div>
  );
}
