import './App.css';
import { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import Products from './components/Products';
import { ProductGridSkeleton } from './components/ProductSkeleton';
import MobileHero from './components/MobileHero';
import ThemeToggle from './components/ThemeToggle';
import { RxHamburgerMenu } from 'react-icons/rx';
import { IoCloseOutline } from 'react-icons/io5';
import { Routes, Route, Link, useNavigate, Outlet, Navigate } from 'react-router-dom'
import Detail from './components/Detail';
import Title from './components/Title'
import Title2 from './components/Title2'
import data2 from "./db/veggie";
import ComVeggie from "./components/ComVeggie";
import Footer from './components/Footer'
import axios from 'axios'
import Cart from "./components/Cart";
import Board from "./components/Board";
import Login from "./components/Login";
import Signup from "./components/Signup";
import MyPage from "./components/MyPage";
import AdminPage from "./components/AdminPage";
import ProductAdd from "./components/ProductAdd";
import { useDispatch, useSelector } from 'react-redux';
import { logout, setSearchTerm, clearSearch, setFavorites } from './store';


function App() {
  const reduxProducts = useSelector((state) => state.products);
  let [veggie, setVeggie] = useState(data2);
  let [count, setCount] = useState(1);
  let [category, setCategory] = useState('전체');
  let [sortKey, setSortKey] = useState('');
  const [productsLoading, setProductsLoading] = useState(true);

  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);
  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  const goTo = (path) => { navigate(path); closeMenu(); };

  useEffect(() => {
    const t = setTimeout(() => setProductsLoading(false), 700);
    return () => clearTimeout(t);
  }, []);

  const { isLoggedIn, currentUser } = useSelector((state) => state.user);
  const { searchTerm } = useSelector((state) => state.search);
  const cartCount = useSelector((state) => state.cart.reduce((s, i) => s + i.count, 0));

  const fruit = useMemo(() => {
    const base = reduxProducts.filter((p) => p.category !== 'veggie');
    if (sortKey === 'low')  return [...base].sort((a, b) => a.price - b.price);
    if (sortKey === 'high') return [...base].sort((a, b) => b.price - a.price);
    if (sortKey === 'name') return [...base].sort((a, b) => (a.title > b.title ? 1 : -1));
    return base;
  }, [reduxProducts, sortKey]);

  const filteredFruit = useMemo(
    () => fruit.filter(
      (item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.content.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [fruit, searchTerm]
  );

  const filteredVeggie = useMemo(
    () => veggie.filter(
      (item) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.content.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [veggie, searchTerm]
  );

  const [showNotif, setShowNotif] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, text: '🍎 오늘의 특가! 사과 20% 할인', read: false },
    { id: 2, text: '🚚 주문하신 상품이 출고되었습니다.', read: false },
    { id: 3, text: '🎉 신규 회원 할인쿠폰이 발급되었습니다!', read: false },
    { id: 4, text: '📦 딸기 신상품이 입고되었습니다.', read: true },
  ]);
  const notifRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotif(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;
  const markAllRead = () => setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  const markRead = (id) => setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  const dispatch = useDispatch();

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    dispatch(logout());
    dispatch(setFavorites([]));
  };

  let navigate = useNavigate();

  return (
    <div className="App">

      {/* ===== Header ===== */}
      <nav className="navbar">
        <div className="navbar-inner">

          {/* 브랜드 */}
          <span className="navbar-brand" onClick={() => navigate('/')}>🍎 과일농장</span>

          {/* 데스크톱 링크 */}
          <div className="navbar-links">
            <span className="nav-link" onClick={() => navigate('/')}>홈으로</span>
            <span className="nav-link" onClick={() => navigate('/detail/1')}>상세페이지</span>
            <span className="nav-link" onClick={() => navigate('/about')}>회사소개</span>
            <span className="nav-link" onClick={() => navigate('/board')}>게시판</span>
            {currentUser?.role === 'admin' && (
              <span className="nav-link nav-link-admin" onClick={() => navigate('/product-add')}>
                + 상품 등록
              </span>
            )}
          </div>

          {/* 데스크톱 검색 */}
          <div className="navbar-search desktop-only">
            <input
              type="text"
              className="navbar-search-input"
              placeholder="상품 검색..."
              value={searchTerm}
              onChange={(e) => dispatch(setSearchTerm(e.target.value))}
            />
            {searchTerm && (
              <button className="navbar-search-clear" onClick={() => dispatch(clearSearch())}>✕</button>
            )}
          </div>

          {/* 데스크톱 인증 */}
          <div className="navbar-auth desktop-only">
            {isLoggedIn ? (
              <>
                <span className="navbar-username">{currentUser?.name}님</span>
                <span className="nav-link" onClick={() => navigate('/mypage')}>마이페이지</span>
                <button className="navbar-cart-btn" onClick={() => navigate('/cart')}>
                  🛒
                  {cartCount > 0 && <span className="navbar-cart-badge">{cartCount}</span>}
                </button>
                <div className="navbar-notif-wrap" ref={notifRef}>
                  <button className="navbar-cart-btn" onClick={() => setShowNotif(v => !v)}>
                    🔔
                    {unreadCount > 0 && <span className="navbar-cart-badge">{unreadCount}</span>}
                  </button>
                  {showNotif && (
                    <div className="notif-dropdown">
                      <div className="notif-header">
                        <span className="notif-title">알림</span>
                        {unreadCount > 0 && (
                          <button className="notif-read-all" onClick={markAllRead}>모두 읽음</button>
                        )}
                      </div>
                      <div className="notif-list">
                        {notifications.length === 0 ? (
                          <p className="notif-empty">알림이 없습니다.</p>
                        ) : notifications.map(n => (
                          <div
                            key={n.id}
                            className={`notif-item${n.read ? ' read' : ''}`}
                            onClick={() => markRead(n.id)}
                          >
                            {!n.read && <span className="notif-dot" />}
                            <span className="notif-text">{n.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                {currentUser?.role === 'admin' && (
                  <button className="btn-admin" onClick={() => navigate('/admin')}>관리자</button>
                )}
                <button className="btn-outline" onClick={handleLogout}>로그아웃</button>
              </>
            ) : (
              <>
                <span className="nav-link" onClick={() => navigate('/login')}>로그인</span>
                <button className="btn-outline" onClick={() => navigate('/signup')}>회원가입</button>
              </>
            )}
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>

          {/* 모바일 오른쪽: 장바구니 + 햄버거 */}
          <div className="mobile-nav-right">
            {isLoggedIn && (
              <button className="navbar-cart-btn" onClick={() => navigate('/cart')}>
                🛒
                {cartCount > 0 && <span className="navbar-cart-badge">{cartCount}</span>}
              </button>
            )}
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <button className="hamburger-btn" onClick={() => setMenuOpen(true)} aria-label="메뉴 열기">
              <RxHamburgerMenu size={22} color="#fff" />
            </button>
          </div>
        </div>
      </nav>

      {/* ===== 모바일 드로어 오버레이 ===== */}
      {menuOpen && <div className="drawer-overlay" onClick={closeMenu} />}

      {/* ===== 모바일 드로어 ===== */}
      <div className={`mobile-drawer${menuOpen ? ' open' : ''}`}>

        {/* 드로어 헤더 */}
        <div className="drawer-header">
          <span className="drawer-brand">🍎 과일농장</span>
          <button className="drawer-close-btn" onClick={closeMenu} aria-label="메뉴 닫기">
            <IoCloseOutline size={26} />
          </button>
        </div>

        {/* 사용자 정보 */}
        {isLoggedIn && (
          <div className="drawer-user">
            <div className="drawer-user-avatar">{currentUser?.name?.[0] ?? '👤'}</div>
            <div>
              <p className="drawer-user-name">{currentUser?.name}님</p>
              <p className="drawer-user-email">{currentUser?.email}</p>
            </div>
          </div>
        )}

        {/* 검색 */}
        <div className="drawer-search">
          <input
            type="text"
            className="drawer-search-input"
            placeholder="상품 검색..."
            value={searchTerm}
            onChange={(e) => dispatch(setSearchTerm(e.target.value))}
          />
          {searchTerm && (
            <button className="drawer-search-clear" onClick={() => { dispatch(clearSearch()); }}>✕</button>
          )}
        </div>

        {/* 네비게이션 링크 */}
        <nav className="drawer-nav">
          <button className="drawer-nav-item" onClick={() => goTo('/')}>🏠 홈으로</button>
          <button className="drawer-nav-item" onClick={() => goTo('/about')}>🏢 회사소개</button>
          <button className="drawer-nav-item" onClick={() => goTo('/board')}>📋 게시판</button>
          {isLoggedIn && (
            <button className="drawer-nav-item" onClick={() => goTo('/mypage')}>👤 마이페이지</button>
          )}
          {isLoggedIn && (
            <button className="drawer-nav-item" onClick={() => goTo('/cart')}>
              🛒 장바구니
              {cartCount > 0 && <span className="drawer-badge">{cartCount}</span>}
            </button>
          )}
          {currentUser?.role === 'admin' && (
            <>
              <button className="drawer-nav-item drawer-nav-admin" onClick={() => goTo('/admin')}>⚙️ 관리자 페이지</button>
              <button className="drawer-nav-item drawer-nav-admin" onClick={() => goTo('/product-add')}>➕ 상품 등록</button>
            </>
          )}
        </nav>

        {/* 하단 액션 */}
        <div className="drawer-footer">
          <div className="drawer-theme-row">
            <span className="drawer-theme-label">{theme === 'dark' ? '다크 모드' : '라이트 모드'}</span>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
          {isLoggedIn ? (
            <button className="drawer-logout-btn" onClick={() => { handleLogout(); closeMenu(); }}>
              로그아웃
            </button>
          ) : (
            <div className="drawer-auth-btns">
              <button className="drawer-login-btn" onClick={() => goTo('/login')}>로그인</button>
              <button className="drawer-signup-btn" onClick={() => goTo('/signup')}>회원가입</button>
            </div>
          )}
        </div>
      </div>

      {/* ===== Routes ===== */}
      <div className="page-container">
      <Routes>
        <Route path="/" element={
          <div>
            <div className="slider"></div>
            <MobileHero />
            <Title />

            {/* 카테고리 탭 + 정렬 */}
            <div className="home-filter-bar">
              <div className="category-tabs">
                {['전체', '과일', '채소'].map((cat) => (
                  <button
                    key={cat}
                    className={`category-tab${category === cat ? ' active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <select
                className="sort-select"
                value={sortKey}
                onChange={(e) => setSortKey(e.target.value)}
              >
                <option value="">정렬 선택</option>
                <option value="low">낮은 가격순</option>
                <option value="high">높은 가격순</option>
                <option value="name">이름순</option>
              </select>
            </div>

            {/* 과일 목록 */}
            {(category === '전체' || category === '과일') && (
              <motion.div
                className="container"
                style={{ marginTop: '20px' }}
                variants={fadeUp} initial="hidden" whileInView="visible"
                viewport={{ once: true, amount: 0.1 }}
              >
                {productsLoading ? (
                  <ProductGridSkeleton count={8} />
                ) : filteredFruit.length === 0 && searchTerm ? (
                  <div className="search-empty-state">
                    <div className="search-empty-icon">🔍</div>
                    <p className="search-empty-title">
                      "<strong>{searchTerm}</strong>"에 해당하는 과일을 찾지 못했어요
                    </p>
                    <p className="search-empty-sub">다른 검색어를 입력하거나 전체 상품을 둘러보세요.</p>
                    <button className="search-empty-btn" onClick={() => dispatch(clearSearch())}>
                      전체 과일 보기
                    </button>
                  </div>
                ) : (
                  <div className="products-grid">
                    {filteredFruit
                      .map((ele, i) => (
                        <motion.div key={ele.id} variants={fadeUp} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}>
                          <Products fruit={ele} />
                        </motion.div>
                      ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* 채소 섹션 */}
            {(category === '전체' || category === '채소') && (
              <>
                <motion.div className="veggie-section-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }}>
                  <Title2 />
                  <button
                    className="btn-load-more"
                    disabled={count >= 3}
                    onClick={() => {
                      if (count === 1) {
                        axios.get('https://dino-21.github.io/react_data/veggie2.json').then((result) => {
                          setVeggie([...veggie, ...result.data]);
                          setCount(count + 1);
                        });
                      } else if (count === 2) {
                        axios.get('https://dino-21.github.io/react_data/veggie3.json').then((result) => {
                          setVeggie([...veggie, ...result.data]);
                          setCount(count + 1);
                        });
                      } else {
                        alert('더이상 상품이 없습니다.');
                      }
                    }}>
                    {count >= 3 ? '✓ 전체 로드 완료' : '+ 3개 상품 더 보기'}
                  </button>
                </motion.div>

                {productsLoading ? (
                  <ProductGridSkeleton count={6} />
                ) : filteredVeggie.length === 0 && searchTerm ? (
                  <div className="search-empty-state">
                    <div className="search-empty-icon">🔍</div>
                    <p className="search-empty-title">
                      "<strong>{searchTerm}</strong>"에 해당하는 채소를 찾지 못했어요
                    </p>
                    <p className="search-empty-sub">다른 검색어를 입력하거나 전체 상품을 둘러보세요.</p>
                    <button className="search-empty-btn" onClick={() => dispatch(clearSearch())}>
                      전체 채소 보기
                    </button>
                  </div>
                ) : (
                  <div className="products-grid" style={{ marginTop: '20px' }}>
                    {filteredVeggie
                      .map((item, i) => (
                        <motion.div key={item.id} variants={fadeUp} custom={i} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }}>
                          <ComVeggie veggie={item} />
                        </motion.div>
                      ))}
                  </div>
                )}
              </>
            )}

            <FruitHistory />
            <CustomerReviews />
            <Footer />
          </div>
        } />

        <Route path="/detail/:paramId" element={<Detail fruit={fruit} />} />

        <Route path="/cart" element={isLoggedIn ? <Cart /> : <Navigate to="/login" />} />

        <Route path="/about" element={<About />}>
          <Route path="member" element={<Member />} />
          <Route path="location" element={<Location />} />
        </Route>

        <Route path="/board" element={<Board />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/mypage" element={<MyPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/product-add" element={<ProductAdd />} />
      </Routes>
      </div>

    </div>
  );
}


function About() {
  return (
    <div className="about-wrap">

      {/* Hero */}
      <div className="about-hero">
        <div className="about-hero-inner">
          <p className="about-hero-badge">🌿 Since 2018</p>
          <h1 className="about-hero-title">자연의 신선함을<br />당신의 식탁으로</h1>
          <p className="about-hero-sub">
            과일농장은 전국 300여 농가와 직접 계약하여<br />
            수확 당일 포장·배송하는 프리미엄 과일 쇼핑몰입니다.
          </p>
          <div className="about-hero-stats">
            <div className="about-stat"><span className="about-stat-num">300+</span><span className="about-stat-label">협력 농가</span></div>
            <div className="about-stat-divider" />
            <div className="about-stat"><span className="about-stat-num">98%</span><span className="about-stat-label">고객 만족도</span></div>
            <div className="about-stat-divider" />
            <div className="about-stat"><span className="about-stat-num">당일</span><span className="about-stat-label">수확 배송</span></div>
            <div className="about-stat-divider" />
            <div className="about-stat"><span className="about-stat-num">6년+</span><span className="about-stat-label">운영 경험</span></div>
          </div>
        </div>
      </div>

      {/* 스토리 */}
      <div className="about-section">
        <div className="about-story">
          <div className="about-story-img">🍎🍊🍋🍇🍓</div>
          <div className="about-story-text">
            <h2 className="about-section-title">우리의 이야기</h2>
            <p>
              2018년, 충청북도의 작은 사과 농가에서 시작했습니다.
              대형 유통업체의 낮은 매입가에 고통받는 농부들을 보며,
              <strong> "농부와 소비자가 직접 만나면 어떨까?"</strong> 라는 질문 하나로 문을 열었습니다.
            </p>
            <p>
              지금은 전국 300여 농가와 함께합니다.
              중간 유통 없이 수확 당일 포장하고, 익일 배송합니다.
              농부는 제 값을 받고, 소비자는 가장 신선한 과일을 만납니다.
            </p>
          </div>
        </div>
      </div>

      {/* 핵심 가치 */}
      <div className="about-section about-section-alt">
        <h2 className="about-section-title center">우리가 지키는 약속</h2>
        <div className="about-values">
          {[
            { icon: '🌱', title: '산지 직송', desc: '농가와 직계약으로 중간 마진 없이 수확 당일 바로 배송합니다.' },
            { icon: '🔍', title: '당도 선별', desc: '모든 과일은 당도계 측정 후 기준치 이상만 출하합니다.' },
            { icon: '📦', title: '신선 보냉 포장', desc: '아이스팩과 완충재로 최상의 상태를 유지해 배송합니다.' },
            { icon: '♻️', title: '친환경 농법', desc: '저농약·무농약 농법을 실천하는 농가를 우선 선정합니다.' },
          ].map((v) => (
            <div className="about-value-card" key={v.title}>
              <div className="about-value-icon">{v.icon}</div>
              <h3 className="about-value-title">{v.title}</h3>
              <p className="about-value-desc">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 서브 내비 */}
      <div className="about-section">
        <div className="about-subnav">
          <Link to="/about/member" className="about-subnav-btn">👥 팀 소개</Link>
          <Link to="/about/location" className="about-subnav-btn">📍 오시는 길</Link>
        </div>
        <Outlet />
      </div>

    </div>
  );
}

function Member() {
  const team = [
    { name: '김자연', role: 'CEO · 창업자', emoji: '👨‍🌾', desc: '충북 출신. 농업 경영학 전공 후 직거래 플랫폼을 창업했습니다.' },
    { name: '이신선', role: '농가 파트너십', emoji: '🤝', desc: '전국 농가 발굴과 계약을 담당합니다. 농부의 언어를 압니다.' },
    { name: '박당도', role: '품질 관리', emoji: '🔬', desc: '매일 아침 당도 측정과 샘플 검수를 진행합니다.' },
    { name: '최빠름', role: '물류 · 배송', emoji: '🚚', desc: '수확 당일 발송 시스템을 설계하고 운영합니다.' },
    { name: '정디자인', role: 'UI/UX 디자이너', emoji: '🎨', desc: '고객이 과일을 더 쉽고 즐겁게 고를 수 있도록 디자인합니다.' },
    { name: '한개발', role: '프론트엔드 개발자', emoji: '💻', desc: '이 쇼핑몰을 만들었습니다. React를 사랑합니다.' },
  ];
  return (
    <div className="about-member-wrap">
      <h3 className="about-sub-title">과일농장을 만드는 사람들</h3>
      <div className="about-member-grid">
        {team.map((m) => (
          <div className="about-member-card" key={m.name}>
            <div className="about-member-emoji">{m.emoji}</div>
            <div className="about-member-name">{m.name}</div>
            <div className="about-member-role">{m.role}</div>
            <p className="about-member-desc">{m.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Location() {
  const hours = [
    { day: '평일', time: '09:00 – 18:00' },
    { day: '토요일', time: '10:00 – 15:00' },
    { day: '일요일 · 공휴일', time: '휴무' },
  ];
  return (
    <div className="about-location-wrap">
      <h3 className="about-sub-title">오시는 길</h3>
      <div className="about-location-grid">
        <div className="about-location-card">
          <h4 className="about-location-card-title">📍 주소</h4>
          <p>서울특별시 강남구 테헤란로 212<br />이젠아카데미 강남점</p>
          <p className="about-location-hint">지하철 2호선 역삼역 1번 출구 도보 3분</p>
        </div>
        <div className="about-location-card">
          <h4 className="about-location-card-title">🕐 운영 시간</h4>
          {hours.map((h) => (
            <div className="about-hours-row" key={h.day}>
              <span className="about-hours-day">{h.day}</span>
              <span className={h.time === '휴무' ? 'about-hours-closed' : 'about-hours-time'}>{h.time}</span>
            </div>
          ))}
        </div>
        <div className="about-location-card">
          <h4 className="about-location-card-title">📞 연락처</h4>
          <p>고객센터: <strong>1588-1234</strong></p>
          <p>이메일: <strong>hello@fruitfarm.kr</strong></p>
          <p>카카오톡: <strong>@과일농장</strong></p>
        </div>
      </div>
      <a
        href="https://map.kakao.com/?q=이젠아카데미+강남"
        target="_blank"
        rel="noopener noreferrer"
        className="about-map-link"
      >
        <div className="about-map-placeholder">
          <div className="about-map-pin">📍</div>
          <div className="about-map-addr">서울특별시 강남구 테헤란로 212 이젠아카데미 강남점</div>
          <div className="about-map-cta">카카오맵으로 보기 →</div>
        </div>
      </a>
    </div>
  );
}


// ── 공통 scroll 애니메이션 variants ──────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, ease: 'easeOut', delay: i * 0.08 },
  }),
};
const fadeLeft  = { hidden: { opacity: 0, x: -50 }, visible: { opacity: 1, x: 0, transition: { duration: 0.55, ease: 'easeOut' } } };
const fadeRight = { hidden: { opacity: 0, x:  50 }, visible: { opacity: 1, x: 0, transition: { duration: 0.55, ease: 'easeOut' } } };

const REVIEWS = [
  { id:1, name:'김지수', product:'제주 한라봉', rating:5, date:'2025-05-01', avatar:'🧑', text:'한라봉이 정말 달고 과즙이 넘쳐요! 포장도 꼼꼼해서 하나도 안 터지고 왔어요. 다음에도 꼭 재구매할게요 🍊' },
  { id:2, name:'박민준', product:'당도선별 수박', rating:5, date:'2025-05-03', avatar:'👩', text:'수박 당도가 기대 이상이었어요. 집에서 먹는데 마트 수박이랑 비교가 안 됩니다. 산지직송이 이런 차이를 만드는군요.' },
  { id:3, name:'이서연', product:'청송 사과', rating:4, date:'2025-05-05', avatar:'🧒', text:'사과가 아삭하고 단맛이 좋아요! 배송도 생각보다 빨리 왔고 신선했습니다. 다만 사이즈가 조금 다양했으면 해요.' },
  { id:4, name:'최현우', product:'설향 딸기', rating:5, date:'2025-05-07', avatar:'👦', text:'딸기 향이 정말 진하고 달콤해요. 아이가 너무 좋아해서 2박스 더 주문했습니다. 이 가격에 이 품질이면 최고죠!' },
  { id:5, name:'정유진', product:'델몬트 바나나', rating:4, date:'2025-05-09', avatar:'👧', text:'바나나가 딱 알맞게 익어서 왔어요. 씹으면 달달한 게 기분 좋습니다. 앞으로도 자주 주문할 것 같아요.' },
  { id:6, name:'강도현', product:'캘리포니아 오렌지', rating:5, date:'2025-05-11', avatar:'🧑', text:'오렌지 즙이 엄청나게 많이 나와요. 매일 아침 착즙해서 먹고 있는데 건강해지는 기분입니다. 강력 추천!' },
];

function CustomerReviews() {
  const avg = (REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length).toFixed(1);

  return (
    <div className="reviews-wrap">
      {/* 헤더 */}
      <motion.div className="reviews-header" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.3 }}>
        <p className="history-eyebrow">CUSTOMER REVIEWS</p>
        <h2 className="history-title">고객 후기</h2>
        <p className="history-sub">직접 구매하고 경험한 생생한 이야기를 들어보세요</p>
      </motion.div>

      {/* 요약 통계 */}
      <motion.div className="reviews-stats" variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }}>
        <div className="reviews-avg-score">{avg}</div>
        <div>
          <div className="reviews-stars">
            {'★'.repeat(5)}
          </div>
          <p className="reviews-total">{REVIEWS.length}개 리뷰 기준</p>
        </div>
        <div className="reviews-bars">
          {[5,4,3,2,1].map(star => {
            const cnt = REVIEWS.filter(r => r.rating === star).length;
            const pct = Math.round((cnt / REVIEWS.length) * 100);
            return (
              <div key={star} className="reviews-bar-row">
                <span className="reviews-bar-label">{star}점</span>
                <div className="reviews-bar-bg">
                  <div className="reviews-bar-fill" style={{ width: `${pct}%` }} />
                </div>
                <span className="reviews-bar-count">{cnt}</span>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* 리뷰 카드 그리드 */}
      <div className="reviews-grid">
        {REVIEWS.map((r, i) => (
          <motion.div key={r.id} className="review-card"
            variants={fadeUp} custom={i} initial="hidden"
            whileInView="visible" viewport={{ once: true, amount: 0.15 }}
          >
            <div className="review-card-top">
              <span className="review-avatar">{r.avatar}</span>
              <div>
                <p className="review-name">{r.name}</p>
                <p className="review-product">🛒 {r.product}</p>
              </div>
              <span className="review-date">{r.date}</span>
            </div>
            <div className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
            <p className="review-text">{r.text}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function FruitHistory() {
  const events = [
    { year: '2018', icon: '🌱', title: '과일농장 창업', desc: '충북 사과 농가 출신 창업자가 산지직거래 플랫폼을 시작했습니다.' },
    { year: '2019', icon: '🤝', title: '농가 파트너십 50곳 달성', desc: '전국 50개 농가와 직계약을 체결하고 정기 배송 서비스를 시작했습니다.' },
    { year: '2020', icon: '📦', title: '보냉 포장 시스템 도입', desc: '신선도 유지를 위한 특수 보냉 포장 시스템을 독자 개발했습니다.' },
    { year: '2021', icon: '🏆', title: '농림부 우수 직거래 플랫폼 선정', desc: '농림축산식품부로부터 우수 농산물 직거래 플랫폼으로 선정되었습니다.' },
    { year: '2022', icon: '🚀', title: '당일 수확·익일 배송 시작', desc: '산지 물류센터 확충으로 수확 당일 포장, 익일 배송 체계를 완성했습니다.' },
    { year: '2023', icon: '🌍', title: '협력 농가 300곳 돌파', desc: '전국 300여 농가와 함께하며 연간 50만 건 이상 배송을 달성했습니다.' },
    { year: '2024', icon: '📱', title: '앱 누적 다운로드 100만 돌파', desc: '모바일 앱 서비스를 출시하고 1년 만에 100만 다운로드를 기록했습니다.' },
    { year: '2025', icon: '✨', title: '지금, 그리고 앞으로', desc: '더 많은 농부와 소비자를 연결하며 건강한 먹거리 문화를 만들어 갑니다.' },
  ];

  return (
    <div className="history-wrap">
      <motion.div className="history-header"
        variants={fadeUp} initial="hidden" whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <p className="history-eyebrow">OUR JOURNEY</p>
        <h2 className="history-title">과일농장의 발자취</h2>
        <p className="history-sub">농부의 땀과 소비자의 신뢰로 함께 성장해온 이야기</p>
      </motion.div>

      <div className="history-timeline">
        {events.map((e, i) => (
          <motion.div
            key={e.year}
            className={`history-item ${i % 2 === 0 ? 'left' : 'right'}`}
            variants={i % 2 === 0 ? fadeLeft : fadeRight}
            initial="hidden" whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <div className="history-card">
              <span className="history-icon">{e.icon}</span>
              <span className="history-year">{e.year}</span>
              <h3 className="history-card-title">{e.title}</h3>
              <p className="history-card-desc">{e.desc}</p>
            </div>
            <div className="history-dot" />
          </motion.div>
        ))}
        <div className="history-line" />
      </div>
    </div>
  );
}

export default App;
