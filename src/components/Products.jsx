import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toggleFavorite } from "../store";

const Products = ({ fruit }) => {
  const { id, title, price, imgUrl, content, calorie } = fruit;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isFav = useSelector((state) => state.favorites.includes(id));

  const handleFav = (e) => {
    e.stopPropagation();
    dispatch(toggleFavorite(id));
  };

  return (
    <div className="product-col" onClick={() => navigate("/detail/" + id)}>
      <div className="product-card">
        <div className="product-img-wrap">
          <img src={imgUrl} alt={title + ' 상품 이미지'} className="product-img" loading="lazy" />
          <button className={`product-fav-btn${isFav ? ' active' : ''}`} onClick={handleFav}>
            {isFav ? '❤️' : '🤍'}
          </button>
        </div>
        <div className="product-info">
          <h5 className="product-name">{title}</h5>
          <p className="product-desc">{content}</p>
          <div className="product-meta">
            <span className="product-price">{price.toLocaleString()}원</span>
            <span className="product-calorie">🔥 {calorie}kcal</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
