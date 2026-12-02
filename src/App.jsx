import { useMemo, useState } from "react";
import { useAsync } from "./hooks/useAsync";
import { useDelayedFlag } from "./hooks/useDelayedFlag";
import { fetchCategories, fetchProducts } from "./api/products";
import { ProductGrid } from "./components/ProductGrid";
import { ProductGridSkeleton } from "./components/Skeletons";
import { ErrorState, EmptyState, StaleBanner } from "./components/States";
import { ReviewsWidget, AppBoundary } from "./components/Boundaries";
import { StatusAnnouncer } from "./components/StatusAnnouncer";
import StatesGallery from "./StatesGallery";
import "./styles.css";

function Shop() {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState([]);

  const cats = useAsync((signal) => fetchCategories(signal), []);
  const products = useAsync(
    (signal) => fetchProducts({ category, query }, signal),
    [category, query],
  );

  // Delay the "Updating…" spinner so fast refreshes never flash it.
  const showSpinner = useDelayedFlag(products.isRefreshing);
  // Delay skeletons too: on a cached/instant response, skip them entirely.
  const showSkeleton = useDelayedFlag(products.isLoading, 150);

  const status = useMemo(() => {
    if (products.isLoading) return "Loading products…";
    if (products.isRefreshing) return "Updating products…";
    if (products.isError) return "Couldn't load products.";
    if (products.data)
      return products.data.length
        ? `${products.data.length} products loaded.`
        : "No products found.";
    return "";
  }, [products]);

  const addToCart = (p) => setCart((c) => [...c, p]);

  let body;
  if (products.status === "idle" || (products.isLoading && !showSkeleton)) {
    // Reserve the grid's height so nothing shifts while we wait out the delay.
    body = <div className="grid-placeholder" />;
  } else if (products.isLoading) {
    body = <ProductGridSkeleton />;
  } else if (products.isError && !products.data) {
    body = (
      <ErrorState
        error={products.error}
        onRetry={products.retry}
        onSecondary={() => {
          setQuery("");
          setCategory("all");
        }}
        secondaryLabel="Show all products"
      />
    );
  } else if (products.data?.length === 0) {
    body = (
      <EmptyState
        kind="search"
        query={query}
        actionLabel="Clear search"
        onAction={() => setQuery("")}
      />
    );
  } else {
    body = (
      <>
        {products.isError && <StaleBanner onRetry={products.retry} />}
        <ProductGrid
          products={products.data}
          onAdd={addToCart}
          refreshing={products.isRefreshing}
        />
      </>
    );
  }

  return (
    <div className="app">
      <StatusAnnouncer message={status} />
      <header className="topbar">
        <h1>Mini-shop</h1>
        <span className="cart-pill">🛒 {cart.length}</span>
      </header>

      <div className="controls">
        <label>
          Category{" "}
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setQuery("");
            }}
          >
            {(cats.data ?? ["all"]).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Search{" "}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. phone"
          />
        </label>
        <span className="spinner-slot" aria-hidden="true">
          {showSpinner && <span className="spinner" />}
          {showSpinner && " Updating…"}
        </span>
      </div>

      {body}

      <ReviewsWidget />

      <section className="cart-box">
        <h2>Cart</h2>
        {cart.length === 0 ? (
          <EmptyState kind="cart" />
        ) : (
          <ul>
            {cart.map((p, i) => (
              <li key={i}>
                {p.title} — ${p.price.toFixed(2)}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function App() {
  // ?gallery shows every state side by side (for the STATES.md screenshots).
  const gallery = new URLSearchParams(window.location.search).has("gallery");
  return <AppBoundary>{gallery ? <StatesGallery /> : <Shop />}</AppBoundary>;
}
