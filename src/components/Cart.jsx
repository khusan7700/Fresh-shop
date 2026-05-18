import { useDispatch, useSelector } from "react-redux";
import { useMemo, useCallback, useState } from "react";
import { addCount, decreaseCount, deleteItem, sortName } from "../store.js";
import { useNavigate } from "react-router-dom";

function Cart() {
  const currentUser = useSelector((s) => s.user.currentUser);
  const cart        = useSelector((s) => s.cart);
  const products    = useSelector((s) => s.products);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [payToast, setPayToast] = useState(false);

  const showPayToast = () => {
    setPayToast(true);
    setTimeout(() => setPayToast(false), 3000);
  };

  const getImgSrc = (imgurl) =>
    imgurl?.startsWith('data:') ? imgurl : `img/${imgurl}`;

  const priceById = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p.price])),
    [products]
  );
  const getPrice = useCallback((id) => priceById[id] ?? 0, [priceById]);

  const subtotal = cart.reduce((sum, item) => sum + getPrice(item.id) * item.count, 0);
  const deliveryFee = subtotal === 0 ? 0 : subtotal >= 30000 ? 0 : 3000;
  const total = subtotal + deliveryFee;

  /* ── 빈 장바구니 ── */
  if (cart.length === 0) {
    return (
      <div className="cart-empty-wrap">
        <div className="cart-empty-icon">🛒</div>
        <h2 className="cart-empty-title">장바구니가 비어 있어요</h2>
        <p className="cart-empty-sub">신선한 과일을 담아보세요!</p>
        <button className="cart-empty-btn" onClick={() => navigate('/')}>
          🍎 쇼핑 시작하기
        </button>
      </div>
    );
  }

  return (
    <div className="cart-wrap">

      {/* 헤더 */}
      <div className="cart-header">
        <h2 className="cart-header-title">
          🛒 {currentUser?.name ?? '내'} 장바구니
        </h2>
        <span className="cart-header-count">{cart.length}개 상품</span>
        <button
          className="cart-sort-btn"
          onClick={() => dispatch(sortName())}
        >
          이름순 정렬
        </button>
      </div>

      <div className="cart-body">

        {/* 상품 목록 */}
        <div className="cart-items">
          {cart.map((item) => {
            const price = getPrice(item.id);
            return (
              <div className="cart-item-card" key={item.id}>
                <img
                  src={getImgSrc(item.imgurl)}
                  alt={item.name + ' 상품 이미지'}
                  className="cart-item-img"
                  loading="lazy"
                  onClick={() => navigate(`/detail/${item.id}`)}
                />
                <div className="cart-item-info">
                  <p className="cart-item-name"
                    onClick={() => navigate(`/detail/${item.id}`)}>
                    {item.name}
                  </p>
                  {price > 0 && (
                    <p className="cart-item-unit-price">
                      {price.toLocaleString()}원 / 1개
                    </p>
                  )}
                  <div className="cart-item-qty">
                    <button
                      className="qty-btn"
                      onClick={() => dispatch(decreaseCount(item.id))}
                      disabled={item.count <= 1}
                      aria-label={`${item.name} 수량 줄이기`}
                    >−</button>
                    <span className="qty-num">{item.count}</span>
                    <button
                      className="qty-btn"
                      onClick={() => dispatch(addCount(item.id))}
                      aria-label={`${item.name} 수량 늘리기`}
                    >+</button>
                  </div>
                </div>
                <div className="cart-item-right">
                  {price > 0 && (
                    <p className="cart-item-total">
                      {(price * item.count).toLocaleString()}원
                    </p>
                  )}
                  <button
                    className="cart-item-delete"
                    onClick={() => dispatch(deleteItem(item.id))}
                    aria-label={`${item.name} 삭제`}
                    title="삭제"
                  >✕</button>
                </div>
              </div>
            );
          })}
        </div>

        {/* 주문 요약 */}
        <div className="cart-summary">
          <h3 className="cart-summary-title">주문 요약</h3>

          <div className="cart-summary-row">
            <span>상품 합계</span>
            <span>{subtotal.toLocaleString()}원</span>
          </div>
          <div className="cart-summary-row">
            <span>배송비</span>
            <span className={deliveryFee === 0 && subtotal > 0 ? 'cart-free' : ''}>
              {deliveryFee === 0 && subtotal > 0 ? '무료' : `${deliveryFee.toLocaleString()}원`}
            </span>
          </div>
          {subtotal > 0 && subtotal < 30000 && (
            <p className="cart-free-hint">
              {(30000 - subtotal).toLocaleString()}원 더 담으면 무료배송!
            </p>
          )}

          <div className="cart-summary-divider" />

          <div className="cart-summary-total">
            <span>최종 결제금액</span>
            <span className="cart-total-price">{total.toLocaleString()}원</span>
          </div>

          {payToast && (
            <div className="cart-pay-toast" role="status" aria-live="polite">
              카카오페이 결제 기능은 준비 중이에요. 조금만 기다려 주세요!
            </div>
          )}
          <button className="cart-order-btn" onClick={showPayToast}>
            <span className="kakaopay-logo">
              <svg width="52" height="16" viewBox="0 0 208 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M28.8 6.4C13.0 6.4 0 16.9 0 29.8c0 7.8 4.8 14.7 12.2 19L9.6 57.6l13.6-8.6c1.8.3 3.7.4 5.6.4 15.8 0 28.8-10.5 28.8-23.4S44.6 6.4 28.8 6.4z" fill="#000"/>
                <text x="68" y="46" fontFamily="Arial, sans-serif" fontWeight="900" fontSize="42" fill="#000">pay</text>
              </svg>
            </span>
            로 결제하기
          </button>
          <button className="cart-continue-btn" onClick={() => navigate('/')}>
            쇼핑 계속하기
          </button>
        </div>

      </div>
    </div>
  );
}

export default Cart;
