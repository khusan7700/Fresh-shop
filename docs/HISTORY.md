# HISTORY.md — 완료된 작업 기록

---

## 2026-05-18 | UX 개선 — alert 제거 / empty state / 접근성 / 이미지 lazy

### 주요 변경 파일

| 파일 | 변경 내용 |
|---|---|
| `src/components/Cart.jsx` | `useState` 추가, `payToast` 상태로 카카오페이 `alert()` → 인라인 토스트 메시지 교체 (`role="status" aria-live="polite"`), 수량 `-` 버튼 `disabled={item.count <= 1}` 처리, 수량 버튼 및 삭제 버튼에 `aria-label` 추가, 상품 이미지 `loading="lazy"` + alt 텍스트 개선 |
| `src/components/Detail.jsx` | 상품 이미지 `loading="lazy"` + alt 텍스트 개선 (장바구니 추가 `added` 피드백은 기존에 이미 구현) |
| `src/components/Products.jsx` | 상품 카드 이미지 `loading="lazy"` + alt 텍스트 개선 |
| `src/App.jsx` | `filteredFruit` / `filteredVeggie`가 빈 배열이고 `searchTerm`이 있을 때 검색 결과 없음 empty state UI 표시 (검색어 명시 + "전체 보기" CTA 버튼) |
| `src/components/Signup.jsx` | `alert()` 성공 메시지 → `success` state + 인라인 `.login-success` 메시지로 교체, 2초 후 `/login` 자동 이동, 에러 메시지 4종 사용자 친화적 문구로 개선, `role="alert"` / `role="status"` 추가 |
| `src/components/Login.jsx` | 에러 메시지 `div`에 `role="alert"` 추가 |
| `src/index.css` | `.cart-pay-toast` (토스트 + fadeIn 애니메이션), `.cart-item-qty .qty-btn:disabled`, `.search-empty-state` (empty state 전체 스타일), `.login-success` 스타일 추가 |

### 결정 사항
- alert() 완전 제거: 브라우저 기본 alert는 UI 흐름을 차단하고 스타일 커스터마이즈가 불가하므로 인라인/토스트 피드백으로 전환
- 수량 `-` disabled: reducer에서 이미 1 이하로 감소하지 않도록 막고 있으나 UI에서도 시각적으로 disabled 처리하여 사용자 혼란 방지
- 검색 empty state: 빈 배열일 때 아무것도 표시하지 않는 것보다 명확한 안내와 CTA 제공이 전환율에 유리
- aria-label / role 추가: 스크린 리더 사용자가 아이콘 전용 버튼(수량, 삭제)의 목적을 이해할 수 있도록 최소 접근성 보장

---

## 2026-05-18 | 성능 최적화 — 렌더링 / Redux / 순수성 개선

### 주요 변경 파일

| 파일 | 변경 내용 |
|---|---|
| `src/store.js` | cart initialState를 빈 배열로 교체 (더미 데이터 제거), addCount의 console.log 4개 제거, decreaseCount의 console.log·alert 제거 → count > 1 조건으로 교체 (reducer 순수성 복원), addItem에 `incoming.count ?? 1` 지원 추가 |
| `src/components/Cart.jsx` | `useSelector((state) => state)` 전체 구독 → 개별 slice 3개 구독으로 교체, `getPrice`의 O(N) find 반복 → `priceById` Map을 `useMemo`로 생성 후 `useCallback` 조회로 교체 |
| `src/components/Detail.jsx` | `handleAddToCart`의 for-loop qty번 dispatch → `count: qty` 단일 dispatch로 교체, `paramId` 변경 시 qty/tap/added/imgZoom을 초기화하는 `useEffect` 추가 |
| `src/App.jsx` | 로컬 `fruit` state + 동기화 `useEffect` 제거 → `useMemo`로 `reduxProducts` 기반 파생값 계산 (SSOT 복원), 정렬 함수 3개 제거 → `sortKey` state + `setSortKey`로 일원화, 인라인 `filter()` → `filteredFruit` / `filteredVeggie` useMemo로 캐시, 미사용 `data` import 제거 |
| `src/components/AdminPage.jsx` | `useEffect` + `localStorage.setItem('products', ...)` 제거 (store.subscribe로 일원화), 미사용 `useEffect` import 제거 |
| `src/components/MyPage.jsx` | `useEffect` + `localStorage.setItem('products', ...)` 제거 (store.subscribe로 일원화), 미사용 `useEffect` import 제거 |

### 결정 사항
- cart 더미 초기값 제거: 앱 최초 실행 시 빈 장바구니가 올바른 초기 상태
- decreaseCount에서 alert 제거: reducer는 순수 함수여야 하며 side effect(alert, console.log)를 가져선 안 됨. 최소 수량 1개 보장 로직으로 대체
- localStorage 저장 단일화: store.subscribe 한 곳에서만 저장하여 dispatch당 최대 3번 저장되던 문제 해결
- App.jsx SSOT: Redux가 SSOT임에도 로컬 state로 복사하면 관리자 상품 변경 시 동기화 지연이 발생하던 구조를 useMemo 파생값으로 완전히 제거

---

## 2026-05-15 | 관리자 페이지 구현 (AdminPage + productsSlice)

### 주요 변경 파일

| 파일 | 변경 내용 |
|---|---|
| `src/db/users.js` | admin@abc.com / admin1234 계정 추가 (role: 'admin') |
| `src/store.js` | productsSlice 추가 (addProduct, updateProduct, deleteProduct), localStorage 초기화 |
| `src/components/Login.jsx` | 로그인 시 role 필드를 currentUser에 포함 |
| `src/components/AdminPage.jsx` | 신규 생성 — 상품 CRUD 관리 페이지 |
| `src/App.jsx` | [관리자] 버튼 (role=admin 조건부), /admin 라우트, products useSelector 연동 |
| `src/App.css` | .btn-admin, .admin-* 스타일 추가 |
| `docs/05_ADMIN.md` | 관리자 페이지 기능 명세 작성 |

### 결정 사항
- 관리자 구분: email 하드코딩 대신 users 데이터의 role 필드로 관리
- 상품 데이터: localStorage 'products' 키 + productsSlice, 최초 실행 시 fruit.js 데이터 주입
- 홈 페이지 fruit 상태를 Redux products로 초기화하고 useEffect로 동기화

---

## 2026-05-15 | 마이페이지 구현 (MyPage 컴포넌트 + 네비게이션 연동)

### 주요 변경 파일

| 파일 | 변경 내용 |
|---|---|
| `src/components/MyPage.jsx` | 마이페이지 컴포넌트 신규 생성 (프로필 카드, 빠른 메뉴, 주문 내역, 계정 정보) |
| `src/App.jsx` | `/mypage` 라우트 등록, navbar 우측에 로그인 시 '마이페이지' 링크 추가 |
| `src/App.css` | `.mypage-*` 스타일 클래스 추가 |
| `docs/mypage.md` | 마이페이지 기능 명세 문서 신규 작성 |

### 결정 사항
- 비로그인 접근 시 `<Navigate to="/login" />` 리다이렉트
- 주문 내역은 Mock 데이터 3건으로 구성 (실제 연동은 Out of Scope)
- 빠른 메뉴 4개 중 쿠폰함·찜 목록은 UI만 구현, 기능은 Out of Scope
- 로그아웃 버튼을 마이페이지 내에도 배치하여 UX 편의성 확보

---

## 2026-05-15 | 상세 페이지 UI 전면 개편 (design.md 가이드 기준)

### 주요 변경 파일

| 파일 | 변경 내용 |
|---|---|
| `src/components/Detail.jsx` | 브레드크럼, 수량선택기(+/−), 합계 실시간 계산, 담기 완료 피드백, 탭 콘텐츠 충실화 |
| `src/index.css` | 상세 페이지 전용 스타일 전면 재작성 (detail-page, qty-ctrl, detail-btn-primary 등) |

### 결정 사항
- 피그마 없이 design.md 색상 토큰 기준 적용 (primary: #22c55e, text: #111827)
- 수량 선택 → 합계 계산 → 장바구니 담기 흐름 추가
- 탭 3개: 상품정보(표 형식), 배송안내, 교환·환불 (내용 실질화)
- Detail.jsx 외 다른 파일 수정 없음

---

## 2026-05-15 | 메인 페이지 수정 — react-bootstrap 완전 제거 + 상품 4열 그리드 + 칼로리 표시

### 주요 변경 파일

| 파일 | 변경 내용 |
|---|---|
| `src/db/fruit.js` | 칼로리(kcal) 필드 추가 |
| `src/components/Products.jsx` | react-bootstrap 제거, 4열 grid 카드 레이아웃, 이름·가격·칼로리 표시 |
| `src/components/Cart.jsx` | react-bootstrap(Table, Button) 제거 → 순수 CSS 테이블 |
| `src/components/Detail.jsx` | react-bootstrap, styled-components 제거 → 순수 CSS, 칼로리 표시 추가 |
| `src/components/Signup.jsx` | react-bootstrap 제거 → Login과 동일한 CSS 클래스 재사용 |
| `src/components/Board.jsx` | react-bootstrap 제거 → 순수 CSS, view 상태 string으로 단순화 |
| `src/index.css` | .products-grid(4열), 상품카드, 장바구니 테이블, Detail 탭 스타일 추가 |

---

## 2026-05-15 | 로그인 페이지 구현 (Bootstrap 제거 → 순수 CSS)

### 주요 변경 파일

| 파일 | 변경 내용 |
|---|---|
| `src/main.jsx` | Bootstrap CSS import 제거, `initMockUsers()` 호출 추가 |
| `src/db/users.js` | Mock 사용자 데이터 생성 (test@fruit.com / 1234 포함), localStorage 초기 주입 함수 |
| `src/components/Login.jsx` | react-bootstrap 제거 → 순수 CSS 클래스로 재작성, 이미 로그인 시 홈 리다이렉트 추가 |
| `src/index.css` | 로그인 페이지 전용 스타일 추가 (.login-page, .login-card, .form-input 등) |
| `src/App.jsx` | react-bootstrap(Navbar, Button 등) 제거 → 순수 HTML + CSS 클래스로 교체 |
| `src/App.css` | 커스텀 Navbar 스타일 추가 (.navbar, .nav-link, .btn-outline 등) |

### 결정 사항
- Bootstrap 완전 제거, 순수 CSS로 대체
- Redux user 슬라이스(login/logout) 기존 코드 재사용
- Mock 인증: localStorage 'users' 키 조회 방식 유지
- 로그인 상태에서 `/login` 접근 시 `<Navigate to="/" />` 리다이렉트
