const ComVeggie = ({ veggie }) => {
  const { imgUrl, title, content, price } = veggie;

  return (
    <div className="product-col">
      <div className="product-card">
        <div className="product-img-wrap">
          <img src={imgUrl} alt={title} className="product-img" />
        </div>
        <div className="product-info">
          <h5 className="product-name">{title}</h5>
          <p className="product-desc">{content}</p>
          <div className="product-meta">
            <span className="product-price">{Number(price).toLocaleString()}원</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComVeggie;
