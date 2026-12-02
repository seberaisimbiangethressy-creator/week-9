export function ProductCard({ product, onAdd }) {
  return (
    <article className="card">
      <img
        className="card-img"
        src={product.thumbnail}
        alt={product.title}
        width="240"
        height="180"
        loading="lazy"
      />
      <div className="card-body">
        <h3 className="card-title">{product.title}</h3>
        <p className="price">${product.price.toFixed(2)}</p>
        <button className="btn" onClick={() => onAdd(product)}>
          Add to cart
        </button>
      </div>
    </article>
  );
}

export function ProductGrid({ products, onAdd, refreshing }) {
  return (
    <div
      className={`grid${refreshing ? " is-refreshing" : ""}`}
      aria-busy={refreshing}
    >
      {products.map((p) => (
        <ProductCard key={p.id} product={p} onAdd={onAdd} />
      ))}
    </div>
  );
}
