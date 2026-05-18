import { useParams, useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useDispatch, useSelector } from 'react-redux';
import { addItem } from '../store.js';
import DetailSkeleton from './DetailSkeleton';

const FEATURES = [
  { icon: '🌱', label: '산지직송' },
  { icon: '🍃', label: '당일수확' },
  { icon: '✨', label: '신선보장' },
  { icon: '♻️', label: '친환경농법' },
];

const GUARANTEES = [
  { icon: '🚚', title: '익일 배송', desc: '수확 후 바로\n포장·출고' },
  { icon: '🔍', title: '당도 선별', desc: '기준치 이상만\n출하합니다' },
  { icon: '📦', title: '보냉 포장', desc: '신선함을 유지한\n특수 포장' },
  { icon: '↩️', title: '품질 보증', desc: '불량 시 24h 내\n100% 교환' },
];

function Detail(props) {
  const { paramId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const cart = useSelector((s) => s.cart);

  const [qty, setQty] = useState(1);
  const [fade, setFade] = useState('');
  const [tap, setTap] = useState(0);
  const [added, setAdded] = useState(false);
  const [imgZoom, setImgZoom] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFade('end');
    return () => setFade('');
  }, []);

  // paramId 변경 시 로컬 UI 상태 초기화 + 스켈레톤 재표시
  useEffect(() => {
    setQty(1);
    setTap(0);
    setAdded(false);
    setImgZoom(false);
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, [paramId]);

  const selproduct = props.fruit.find((x) => x.id === Number(paramId));

  if (loading) return <DetailSkeleton />;

  if (!selproduct) {
    return (
      <div className="detail-not-found">
        <div style={{ fontSize: 64, marginBottom: 16 }}>🍽️</div>
        <p style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>상품을 찾을 수 없어요</p>
        <p style={{ color: '#9ca3af', marginBottom: 24 }}>삭제되었거나 잘못된 주소입니다.</p>
        <button className="detail-btn-primary" onClick={() => navigate('/')}>홈으로 돌아가기</button>
      </div>
    );
  }

  const { id, imgUrl, title, content, price, calorie } = selproduct;
  const total = price * qty;
  const cartCount = cart.find((c) => c.id === id)?.count ?? 0;

  const handleAddToCart = () => {
    dispatch(addItem({ id, imgurl: imgUrl, name: title, count: qty }));
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className={'detail-page start ' + fade}>

      {/* 브레드크럼 */}
      <div className="detail-breadcrumb">
        <span onClick={() => navigate('/')} className="detail-breadcrumb-link">홈</span>
        <span className="detail-breadcrumb-sep">›</span>
        <span className="detail-breadcrumb-link" onClick={() => navigate('/')}>과일</span>
        <span className="detail-breadcrumb-sep">›</span>
        <span className="detail-breadcrumb-cur">{title}</span>
      </div>

      {/* 메인 */}
      <div className="detail-main">

        {/* 왼쪽: 이미지 */}
        <div className="detail-img-section">
          <div
            className={`detail-img-wrap${imgZoom ? ' zoomed' : ''}`}
            onClick={() => setImgZoom((z) => !z)}
            title="클릭하여 확대/축소"
          >
            <img src={'/' + imgUrl} alt={title + ' 상품 이미지'} className="detail-img" loading="lazy" />
            <div className="detail-img-zoom-hint">{imgZoom ? '🔍 클릭하여 축소' : '🔍 클릭하여 확대'}</div>
          </div>

          {/* 특성 칩 */}
          <div className="detail-features">
            {FEATURES.map((f) => (
              <span key={f.label} className="detail-feature-chip">
                {f.icon} {f.label}
              </span>
            ))}
          </div>
        </div>

        {/* 오른쪽: 정보 */}
        <div className="detail-info">

          <div className="detail-badges">
            <span className="badge-fruit">신선 과일</span>
            {calorie && calorie < 40 && <span className="badge-low-cal">저칼로리</span>}
            {cartCount > 0 && (
              <span className="badge-incart">🛒 장바구니 {cartCount}개</span>
            )}
          </div>

          <h2 className="detail-title">{title}</h2>
          <p className="detail-desc">{content}</p>

          {/* 칼로리 바 */}
          {calorie && (
            <div className="detail-calorie-card">
              <div className="detail-calorie-header">
                <span>🔥 칼로리</span>
                <strong>{calorie}kcal</strong>
                <span className="calorie-unit">/ 100g</span>
              </div>
              <div className="detail-calorie-bar-bg">
                <div
                  className="detail-calorie-bar-fill"
                  style={{ width: `${Math.min((calorie / 100) * 100, 100)}%` }}
                />
              </div>
              <div className="detail-calorie-scale">
                <span>0</span><span>저</span><span>중</span><span>고 100kcal</span>
              </div>
            </div>
          )}

          <div className="detail-divider" />

          {/* 가격 */}
          <div className="detail-price-row">
            <span className="detail-price-label">판매가</span>
            <span className="detail-price">{price.toLocaleString()}<small>원</small></span>
          </div>

          <div className="detail-divider" />

          {/* 수량 */}
          <div className="detail-qty-row">
            <span className="detail-qty-label">수량</span>
            <div className="detail-qty-ctrl">
              <button className="qty-btn" onClick={() => setQty(q => Math.max(1, q - 1))} disabled={qty <= 1}>−</button>
              <span className="qty-value">{qty}</span>
              <button className="qty-btn" onClick={() => setQty(q => q + 1)}>+</button>
            </div>
          </div>

          {/* 합계 */}
          <div className="detail-total-row">
            <span className="detail-total-label">합계</span>
            <div>
              {qty > 1 && (
                <span className="detail-total-qty-hint">{price.toLocaleString()}원 × {qty} =&nbsp;</span>
              )}
              <span className="detail-total">{total.toLocaleString()}원</span>
            </div>
          </div>

          {/* 버튼 */}
          <div className="detail-btn-group">
            <button
              className={'detail-btn-primary' + (added ? ' added' : '')}
              onClick={handleAddToCart}
            >
              {added ? '✓ 담겼습니다!' : '🛒 장바구니 담기'}
            </button>
            <Link to="/cart" className="detail-btn-secondary">장바구니 보기</Link>
          </div>

          {/* 신선 보장 카드 */}
          <div className="detail-guarantees">
            {GUARANTEES.map((g) => (
              <div key={g.title} className="detail-guarantee-item">
                <span className="detail-guarantee-icon">{g.icon}</span>
                <span className="detail-guarantee-title">{g.title}</span>
                <span className="detail-guarantee-desc">{g.desc}</span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* 탭 */}
      <div className="detail-tab-section">
        <div className="detail-tabs">
          {['상품정보', '배송안내', '교환·환불'].map((label, i) => (
            <button
              key={i}
              className={'detail-tab' + (tap === i ? ' active' : '')}
              onClick={() => setTap(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <TabContent tap={tap} product={{ title, content, calorie, price }} />
      </div>

    </div>
  );
}

function TabContent({ tap, product }) {
  const [fade, setFade] = useState('');
  useEffect(() => {
    setTimeout(() => setFade('end'), 10);
    return () => setFade('');
  }, [tap]);

  const contents = [
    <div className="tab-content-body">
      <table className="tab-info-table">
        <tbody>
          <tr><th>상품명</th><td>{product.title}</td></tr>
          <tr><th>상품설명</th><td>{product.content}</td></tr>
          {product.calorie && <tr><th>칼로리</th><td>{product.calorie}kcal / 100g</td></tr>}
          <tr><th>원산지</th><td>국내산 / 수입산 (상품별 상이)</td></tr>
          <tr><th>보관방법</th><td>서늘하고 직사광선이 없는 곳에 보관</td></tr>
          <tr><th>유통기한</th><td>배송 후 3~7일 이내 섭취 권장</td></tr>
        </tbody>
      </table>
    </div>,

    <div className="tab-content-body">
      <div className="tab-card-list">
        {[
          { icon: '📦', title: '출고 일정', desc: '주문 확인 후 1~3일 이내 출고됩니다.' },
          { icon: '💰', title: '배송비', desc: '50,000원 이상 무료 · 미만 시 3,000원' },
          { icon: '🏝️', title: '도서산간', desc: '제주·도서산간 지역은 추가 배송비가 발생할 수 있습니다.' },
          { icon: '🌡️', title: '신선 배송', desc: '보냉 포장으로 신선도를 유지합니다.' },
        ].map((item) => (
          <div className="tab-card" key={item.title}>
            <span className="tab-card-icon">{item.icon}</span>
            <div>
              <p className="tab-card-title">{item.title}</p>
              <p className="tab-card-desc">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>,

    <div className="tab-content-body">
      <div className="tab-card-list">
        {[
          { icon: '❌', title: '단순 변심', desc: '신선 식품 특성상 단순 변심으로 인한 교환·환불은 불가합니다.' },
          { icon: '📸', title: '불량·오배송', desc: '수령 후 24시간 이내 사진과 함께 고객센터에 문의해주세요.' },
          { icon: '💥', title: '배송 중 파손', desc: '사진 확인 후 재배송 또는 환불로 처리합니다.' },
          { icon: '📞', title: '고객센터', desc: '1588-1234 · 평일 09:00~18:00' },
        ].map((item) => (
          <div className="tab-card" key={item.title}>
            <span className="tab-card-icon">{item.icon}</span>
            <div>
              <p className="tab-card-title">{item.title}</p>
              <p className="tab-card-desc">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>,
  ];

  return <div className={'start ' + fade}>{contents[tap]}</div>;
}

export default Detail;
