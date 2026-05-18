# MyPage — 마이페이지 기능 명세

## 개요

로그인한 사용자가 자신의 프로필, 주문 내역, 계정 정보를 확인할 수 있는 전용 페이지.
비로그인 상태에서 접근 시 `/login`으로 자동 리다이렉트한다.

---

## 접근 경로

| 경로 | 접근 조건 |
|---|---|
| `/mypage` | 로그인 필수 (비로그인 시 `/login` 리다이렉트) |

---

## 레이아웃 — 네비게이션 연동

헤더(`navbar-auth`) 오른쪽 영역에 로그인 상태일 때만 **마이페이지** 링크 노출.

```
[홈으로] [상세페이지] [장바구니] [회사소개] [게시판]    [홍길동님] [마이페이지] [로그아웃]
                                                         ↑ navbar 우측 끝
```

---

## 구성 섹션

### 1. 프로필 카드 (`mypage-profile-card`)
| 항목 | 내용 |
|---|---|
| 아바타 | 이름 첫 글자 표시 (녹색 원형) |
| 이름 | Redux `currentUser.name` |
| 이메일 | Redux `currentUser.email` |
| 로그아웃 버튼 | localStorage 초기화 + Redux logout 디스패치 후 홈 이동 |

### 2. 빠른 메뉴 (`mypage-quick-menu`)
4개 버튼 그리드:
- 🛒 장바구니 → `/cart`
- 🍎 쇼핑 계속 → `/`
- 💌 쿠폰함 (UI만, 기능 미구현)
- ⭐ 찜 목록 (UI만, 기능 미구현)

### 3. 최근 주문 내역 (`mypage-order-card`)
Mock 데이터 3건 표시:

| 필드 | 설명 |
|---|---|
| 주문번호 | `ORD-XXX` 형식 |
| 주문일 | `YYYY-MM-DD` |
| 상품 목록 | 상품명 + 수량 |
| 합계 | 원화 표시 |
| 상태 | 배송완료(녹) / 배송중(황) / 주문접수(회) |

### 4. 계정 정보
| 항목 | 값 |
|---|---|
| 이름 | currentUser.name |
| 이메일 | currentUser.email |
| 회원 등급 | 🌱 일반 회원 (고정) |

---

## 관련 파일

| 파일 | 역할 |
|---|---|
| `src/components/MyPage.jsx` | 마이페이지 컴포넌트 |
| `src/App.jsx` | `/mypage` 라우트 등록, 헤더 링크 추가 |
| `src/App.css` | `.mypage-*` 스타일 클래스 |
| `src/store.js` | `user` 슬라이스 (isLoggedIn, currentUser, logout) |

---

## 상태 의존성

```
Redux store.user
  ├── isLoggedIn   → 비로그인 시 리다이렉트
  ├── currentUser.name  → 프로필 표시
  └── currentUser.email → 프로필 표시
```

---

## Out of Scope (현재 버전)

- 프로필 수정 기능
- 비밀번호 변경
- 실제 주문 내역 연동 (현재 Mock 데이터)
- 쿠폰함, 찜 목록 기능 구현
