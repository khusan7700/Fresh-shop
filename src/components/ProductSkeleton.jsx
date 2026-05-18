const ProductSkeleton = () => (
  <div className="product-col">
    <div className="product-card skeleton-card">
      <div className="skeleton-img" />
      <div className="skeleton-body">
        <div className="skeleton-line skeleton-title" />
        <div className="skeleton-line skeleton-desc" />
        <div className="skeleton-line skeleton-desc-short" />
        <div className="skeleton-meta">
          <div className="skeleton-line skeleton-price" />
          <div className="skeleton-line skeleton-calorie" />
        </div>
      </div>
    </div>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="products-grid">
    {Array.from({ length: count }, (_, i) => (
      <ProductSkeleton key={i} />
    ))}
  </div>
);

export default ProductSkeleton;
