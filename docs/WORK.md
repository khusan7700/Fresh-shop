# WORK.md — 현재 작업 현황

## 진행 예정

### 위시리스트(찜 목록) 기능 개발
- 상세: `docs/04_WISHLIST.md` 참조
- 구현 순서
  1. `store.js` — `wishlistSlice` 추가 (toggleWishlist, clearWishlist)
  2. `Wishlist.jsx` — 전용 페이지 (그리드, 빈 상태, 장바구니 담기, 삭제)
  3. `App.jsx` — `/wishlist` 라우트 등록
  4. `Products.jsx` — 하트 오버레이 버튼 (e.stopPropagation 처리)
  5. `Detail.jsx` — 찜하기/해제 버튼 추가
  6. `MyPage.jsx` — 찜 목록 버튼 → `/wishlist` 연결
  7. `App.css` — 스타일 추가

## 결정 사항
- Bootstrap 제거 후 순수 CSS(App.css + index.css)로 스타일링
- Redux user 슬라이스(login/logout 액션)는 기존 코드 재사용
- Mock 인증: localStorage 'users' 키 + 고정 계정(test@fruit.com / 1234) 병행
- 로그인 상태면 /login 접근 시 홈으로 리다이렉트 (Navigate 컴포넌트 사용)
