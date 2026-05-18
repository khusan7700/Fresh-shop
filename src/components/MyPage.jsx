import { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Navigate } from 'react-router-dom';
import { logout, updateUser, addProduct, deleteProduct, toggleFavorite, setFavorites } from '../store';

const mockOrders = [
  { id: 'ORD-001', date: '2026-05-10', items: ['사과 x2', '바나나 x1'], total: 12500, status: '배송완료' },
  { id: 'ORD-002', date: '2026-05-13', items: ['수박 x1', '참외 x3'], total: 28000, status: '배송중' },
  { id: 'ORD-003', date: '2026-05-15', items: ['딸기 x2'], total: 9800, status: '주문접수' },
];

const statusColor = {
  '배송완료': '#2d6a4f',
  '배송중': '#f59e0b',
  '주문접수': '#6b7280',
};

const EMPTY_PRODUCT = { title: '', price: '', calorie: '', content: '' };

function MyPage() {
  const { isLoggedIn, currentUser } = useSelector((state) => state.user);
  const products  = useSelector((state) => state.products);
  const favoriteIds = useSelector((state) => state.favorites);
  const favProducts = products.filter((p) => favoriteIds.includes(p.id));
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const favRef = useRef(null);
  const isAdmin = currentUser?.role === 'admin';

  // 계정 정보 수정 상태
  const [editMode, setEditMode] = useState(false);
  const [newName, setNewName] = useState('');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState('');

  // 관리자 상품 추가 상태
  const [showProductForm, setShowProductForm] = useState(false);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [productError, setProductError] = useState('');

  if (!isLoggedIn) return <Navigate to="/login" />;

  // ── 로그아웃 ──────────────────────────────────────────
  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    dispatch(logout());
    dispatch(setFavorites([]));
    navigate('/');
  };

  // ── 계정 정보 수정 ────────────────────────────────────
  const openEdit = () => {
    setNewName(currentUser?.name || '');
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
    setEditError(''); setEditSuccess('');
    setEditMode(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setEditError(''); setEditSuccess('');

    const trimmedName = newName.trim();
    if (!trimmedName) { setEditError('이름을 입력해주세요.'); return; }

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const idx = users.findIndex((u) => u.email === currentUser.email);
    if (idx === -1) { setEditError('사용자 정보를 찾을 수 없습니다.'); return; }

    if (currentPw || newPw || confirmPw) {
      if (!currentPw) { setEditError('현재 비밀번호를 입력해주세요.'); return; }
      if (users[idx].password !== currentPw) { setEditError('현재 비밀번호가 일치하지 않습니다.'); return; }
      if (newPw.length < 4) { setEditError('새 비밀번호는 4자 이상이어야 합니다.'); return; }
      if (newPw !== confirmPw) { setEditError('새 비밀번호가 일치하지 않습니다.'); return; }
      users[idx].password = newPw;
    }

    users[idx].name = trimmedName;
    localStorage.setItem('users', JSON.stringify(users));
    const updatedUser = { name: trimmedName, email: currentUser.email, role: currentUser.role };
    localStorage.setItem('loggedInUser', JSON.stringify(updatedUser));
    dispatch(updateUser({ name: trimmedName }));

    setEditSuccess('정보가 성공적으로 변경되었습니다.');
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
    setEditMode(false);
  };

  // ── 상품 추가 (관리자) ────────────────────────────────
  const handleProductSubmit = (e) => {
    e.preventDefault();
    setProductError('');

    if (!productForm.title.trim()) { setProductError('상품명을 입력해주세요.'); return; }
    if (!productForm.price || isNaN(Number(productForm.price)) || Number(productForm.price) <= 0) {
      setProductError('올바른 가격을 입력해주세요.'); return;
    }
    if (!productForm.content.trim()) { setProductError('상품 설명을 입력해주세요.'); return; }

    dispatch(addProduct({
      title: productForm.title.trim(),
      price: Number(productForm.price),
      calorie: productForm.calorie ? Number(productForm.calorie) : null,
      content: productForm.content.trim(),
      imgUrl: 'img/fruit1.jpg',
    }));

    setProductForm(EMPTY_PRODUCT);
    setShowProductForm(false);
  };

  // ── 렌더링 ────────────────────────────────────────────
  return (
    <div className="mypage-wrap">

      {/* 프로필 카드 */}
      <div className="mypage-profile-card">
        <div className="mypage-avatar">{currentUser?.name?.charAt(0) || '?'}</div>
        <div className="mypage-profile-info">
          <h2 className="mypage-profile-name">
            {currentUser?.name}님
            {isAdmin && <span className="mypage-admin-badge">관리자</span>}
          </h2>
          <p className="mypage-profile-email">{currentUser?.email}</p>
        </div>
        <button className="mypage-logout-btn" onClick={handleLogout}>로그아웃</button>
      </div>

      {/* 빠른 메뉴 */}
      <div className="mypage-quick-menu">
        <div className="mypage-quick-item" onClick={() => navigate('/cart')}>
          <span className="mypage-quick-icon">🛒</span>
          <span>장바구니</span>
        </div>
        <div className="mypage-quick-item" onClick={() => navigate('/')}>
          <span className="mypage-quick-icon">🍎</span>
          <span>쇼핑 계속</span>
        </div>
        <div className="mypage-quick-item">
          <span className="mypage-quick-icon">💌</span>
          <span>쿠폰함</span>
        </div>
        <div className="mypage-quick-item" onClick={() => favRef.current?.scrollIntoView({ behavior: 'smooth' })}>
          <span className="mypage-quick-icon">❤️</span>
          <span>찜 목록</span>
          {favProducts.length > 0 && <span className="mypage-quick-badge">{favProducts.length}</span>}
        </div>
      </div>

      {/* ── 관리자 전용: 상품 관리 섹션 ── */}
      {isAdmin && (
        <div className="mypage-section mypage-admin-section">
          <div className="mypage-section-header">
            <h3 className="mypage-section-title" style={{ margin: 0, border: 'none', paddingBottom: 0 }}>
              🛠 상품 관리
              <span className="mypage-product-count">{products.length}개 등록</span>
            </h3>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                className="mypage-edit-btn"
                onClick={() => { setShowProductForm(!showProductForm); setProductError(''); setProductForm(EMPTY_PRODUCT); }}
              >
                {showProductForm ? '취소' : '+ 상품 추가'}
              </button>
              <button className="mypage-admin-page-btn" onClick={() => navigate('/admin')}>
                전체 관리 →
              </button>
            </div>
          </div>

          {/* 상품 추가 인라인 폼 */}
          {showProductForm && (
            <form onSubmit={handleProductSubmit} className="mypage-product-form">
              {productError && <div className="mypage-edit-error">{productError}</div>}
              <div className="mypage-product-form-grid">
                <div className="mypage-edit-group">
                  <label className="mypage-edit-label">상품명 *</label>
                  <input className="mypage-edit-input" placeholder="예: 한라봉"
                    value={productForm.title}
                    onChange={(e) => setProductForm({ ...productForm, title: e.target.value })} />
                </div>
                <div className="mypage-edit-group">
                  <label className="mypage-edit-label">가격 (원) *</label>
                  <input className="mypage-edit-input" type="number" placeholder="예: 15000" min="1"
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} />
                </div>
                <div className="mypage-edit-group">
                  <label className="mypage-edit-label">칼로리 (kcal)</label>
                  <input className="mypage-edit-input" type="number" placeholder="예: 45" min="0"
                    value={productForm.calorie}
                    onChange={(e) => setProductForm({ ...productForm, calorie: e.target.value })} />
                </div>
              </div>
              <div className="mypage-edit-group">
                <label className="mypage-edit-label">상품 설명 *</label>
                <input className="mypage-edit-input" placeholder="상품 설명을 입력하세요"
                  value={productForm.content}
                  onChange={(e) => setProductForm({ ...productForm, content: e.target.value })} />
              </div>
              <div className="mypage-edit-actions">
                <button type="submit" className="mypage-save-btn">등록</button>
              </div>
            </form>
          )}

          {/* 최근 등록 상품 목록 */}
          <div className="mypage-product-list">
            {[...products].reverse().slice(0, 5).map((p) => (
              <div key={p.id} className="mypage-product-row">
                <div className="mypage-product-row-info">
                  <span className="mypage-product-row-name">{p.title}</span>
                  <span className="mypage-product-row-price">{p.price.toLocaleString()}원</span>
                </div>
                <button
                  className="mypage-product-delete-btn"
                  onClick={() => { if (window.confirm(`"${p.title}" 삭제하시겠습니까?`)) dispatch(deleteProduct(p.id)); }}
                >
                  삭제
                </button>
              </div>
            ))}
            {products.length > 5 && (
              <p className="mypage-product-more" onClick={() => navigate('/admin')}>
                +{products.length - 5}개 더 보기 →
              </p>
            )}
          </div>
        </div>
      )}

      {/* 찜한 상품 */}
      <div className="mypage-section" ref={favRef}>
        <h3 className="mypage-section-title">❤️ 찜한 상품 <span className="mypage-fav-count">{favProducts.length}개</span></h3>
        {favProducts.length === 0 ? (
          <div className="mypage-fav-empty">
            <span className="mypage-fav-empty-icon">🤍</span>
            <p>아직 찜한 상품이 없어요.</p>
            <button className="mypage-fav-go-btn" onClick={() => navigate('/')}>상품 보러가기</button>
          </div>
        ) : (
          <div className="mypage-fav-grid">
            {favProducts.map((p) => (
              <div key={p.id} className="mypage-fav-card">
                <div className="mypage-fav-img-wrap" onClick={() => navigate(`/detail/${p.id}`)}>
                  <img
                    src={p.imgUrl?.startsWith('data:') ? p.imgUrl : '/' + p.imgUrl}
                    alt={p.title}
                    className="mypage-fav-img"
                  />
                </div>
                <div className="mypage-fav-info">
                  <p className="mypage-fav-name" onClick={() => navigate(`/detail/${p.id}`)}>{p.title}</p>
                  <p className="mypage-fav-price">{p.price.toLocaleString()}원</p>
                </div>
                <button
                  className="mypage-fav-remove"
                  onClick={() => dispatch(toggleFavorite(p.id))}
                  title="찜 해제"
                >❤️</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 최근 주문 내역 */}
      <div className="mypage-section">
        <h3 className="mypage-section-title">최근 주문 내역</h3>
        {mockOrders.map((order) => (
          <div key={order.id} className="mypage-order-card">
            <div className="mypage-order-header">
              <span className="mypage-order-id">{order.id}</span>
              <span className="mypage-order-status" style={{ color: statusColor[order.status] }}>
                {order.status}
              </span>
            </div>
            <p className="mypage-order-date">{order.date}</p>
            <p className="mypage-order-items">{order.items.join(', ')}</p>
            <p className="mypage-order-total">총 {order.total.toLocaleString()}원</p>
          </div>
        ))}
      </div>

      {/* 계정 정보 & 편집 */}
      <div className="mypage-section">
        <div className="mypage-section-header">
          <h3 className="mypage-section-title" style={{ margin: 0, border: 'none', paddingBottom: 0 }}>계정 정보</h3>
          {!editMode && <button className="mypage-edit-btn" onClick={openEdit}>정보 수정</button>}
        </div>

        {editSuccess && <div className="mypage-success">{editSuccess}</div>}

        {editMode ? (
          <form onSubmit={handleSave} className="mypage-edit-form">
            {editError && <div className="mypage-edit-error">{editError}</div>}
            <div className="mypage-edit-group">
              <label className="mypage-edit-label">이름</label>
              <input type="text" className="mypage-edit-input" value={newName}
                onChange={(e) => setNewName(e.target.value)} placeholder="새 이름 입력" />
            </div>
            <div className="mypage-edit-divider">비밀번호 변경 (변경하지 않으려면 비워두세요)</div>
            <div className="mypage-edit-group">
              <label className="mypage-edit-label">현재 비밀번호</label>
              <input type="password" className="mypage-edit-input" value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)} placeholder="현재 비밀번호" />
            </div>
            <div className="mypage-edit-group">
              <label className="mypage-edit-label">새 비밀번호</label>
              <input type="password" className="mypage-edit-input" value={newPw}
                onChange={(e) => setNewPw(e.target.value)} placeholder="새 비밀번호 (4자 이상)" />
            </div>
            <div className="mypage-edit-group">
              <label className="mypage-edit-label">새 비밀번호 확인</label>
              <input type="password" className="mypage-edit-input" value={confirmPw}
                onChange={(e) => setConfirmPw(e.target.value)} placeholder="새 비밀번호 재입력" />
            </div>
            <div className="mypage-edit-actions">
              <button type="button" className="mypage-cancel-btn" onClick={() => setEditMode(false)}>취소</button>
              <button type="submit" className="mypage-save-btn">저장</button>
            </div>
          </form>
        ) : (
          <div style={{ marginTop: '16px' }}>
            <div className="mypage-info-row">
              <span className="mypage-info-label">이름</span>
              <span className="mypage-info-value">{currentUser?.name}</span>
            </div>
            <div className="mypage-info-row">
              <span className="mypage-info-label">이메일</span>
              <span className="mypage-info-value">{currentUser?.email}</span>
            </div>
            <div className="mypage-info-row">
              <span className="mypage-info-label">회원 등급</span>
              <span className="mypage-info-value">
                {isAdmin ? '🛠 관리자' : '🌱 일반 회원'}
              </span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default MyPage;
