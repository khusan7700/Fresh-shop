# 위시리스트(찜 목록) 기능 기획서

## 1. 현재 상태 (As-Is)

| 항목 | 현황 |
|---|---|
| MyPage 빠른 메뉴 "⭐ 찜 목록" | UI만 존재, 기능 미구현 |
| 상품 카드(Products.jsx) | 클릭 시 상세 이동만 |
| 상세 페이지(Detail.jsx) | 장바구니 담기만 있음 |
| fruit id | 1~9 |
| veggie id | 1~3 (fruit와 **충돌**) |

---

## 2. 목표 (To-Be)

- 상품 카드·상세 페이지에서 **하트 버튼 한 번**으로 찜 추가/해제
- `/wishlist` 전용 페이지에서 찜 목록 확인 + 장바구니 담기
- MyPage "⭐ 찜 목록" → `/wishlist` 연결
- 로그인 없이도 찜 가능(localStorage 영속), 새로고침 후에도 유지

---

## 3. 핵심 설계 결정

### 3-1. 로그인 요구 여부

| 옵션 | 장점 | 단점 |
|---|---|---|
| A. 비로그인도 찜 가능 | 마찰 없음, UX 좋음 | 사용자 간 공유 불가 |
| B. 로그인 필수 | 향후 서버 연동 쉬움 | 로그인 유도 필요 |

→ **옵션 A 채택**: 장바구니(Cart)도 비로그인 열람 가능한 이 프로젝트 성격상 비로그인 찜 허용.
`/wishlist` 페이지도 로그인 불필요로 설정.

### 3-2. 상품 ID 충돌 해결

fruit와 veggie가 모두 `id: 1`을 가짐 → 찜 목록에서 구분 불가.

```js
// wishlistSlice 아이템 구조
{
  uid: 'fruit-1',   // category + id 조합 고유 키
  id: 1,
  category: 'fruit', // 'fruit' | 'veggie'
  title: '수박',
  price: 29000,
  imgUrl: 'img/fruit1.jpg',
  content: '...',
  calorie: 30        // veggie는 없을 수 있음
}
```

### 3-3. 영속성 방식

Redux `wishlistSlice` + `localStorage` 동기화 — cartSlice와 동일 패턴.

```js
// store.js 초기화
const storedWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
```

localStorage 저장은 Redux middleware로 처리하지 않고,
`toggleWishlist` 액션 실행 직후 `useEffect`로 동기화한다.

---

## 4. 데이터 흐름

```
[상품 카드 ❤️ 클릭]
    │
    ▼
dispatch(toggleWishlist({ uid, id, category, title, price, imgUrl, content }))
    │
    ├─ uid가 wishlist에 없음 → 추가 (push)
    └─ uid가 wishlist에 있음 → 제거 (filter)
    │
    ▼
Redux store.wishlist 갱신
    │
    ├─ 상품 카드 하트 아이콘 ← 색상 변경 (빈 하트 ↔ 채워진 하트)
    └─ /wishlist 페이지 목록 자동 반영
    │
    ▼
localStorage('wishlist') 동기화 (useEffect)
```

---

## 5. 파일 구성

```
변경
├── src/store.js                    # wishlistSlice 추가, localStorage 초기값
├── src/components/Products.jsx     # 하트 버튼 오버레이 추가
├── src/components/Detail.jsx       # 찜하기 버튼 추가
├── src/components/MyPage.jsx       # 찜 목록 버튼 → /wishlist 연결
├── src/App.jsx                     # /wishlist 라우트 등록
└── src/App.css                     # 하트 버튼, 위시리스트 페이지 스타일

신규
└── src/components/Wishlist.jsx     # 위시리스트 전용 페이지
```

---

## 6. 화면별 상세 명세

### 6-1. 상품 카드 (Products.jsx) — 하트 오버레이

```
┌─────────────────┐
│  [상품 이미지]  │
│           ❤️   │  ← 우상단 오버레이 버튼
│                 │
│  상품명         │
│  가격           │
└─────────────────┘
```

- **빈 하트(🤍)**: 미찜 상태
- **채워진 하트(❤️)**: 찜 상태, 붉은색
- 카드 클릭(상세 이동)과 하트 클릭이 **이벤트 버블링 충돌**하지 않도록 `e.stopPropagation()` 처리

### 6-2. 상세 페이지 (Detail.jsx) — 찜하기 버튼

```
[🛒 장바구니 담기]  [❤️ 찜하기 / 찜해제]  [장바구니 보기]
```

- 이미 찜한 상품이면 "❤️ 찜 해제"로 텍스트 변경

### 6-3. 위시리스트 페이지 (/wishlist)

```
┌──────────────────────────────────────┐
│  ❤️ 찜 목록                    3개   │
├──────────────────────────────────────┤
│  [상품카드] [상품카드] [상품카드]    │
│  이름 / 가격                         │
│  [🛒 장바구니 담기]  [🗑 삭제]      │
├──────────────────────────────────────┤
│  (빈 상태) 찜한 상품이 없습니다.     │
│  [쇼핑 계속하기]                     │
└──────────────────────────────────────┘
```

| 기능 | 동작 |
|---|---|
| 상품 클릭 | `/detail/:id` 이동 |
| 장바구니 담기 | `dispatch(addItem(...))` |
| 삭제(🗑) | `dispatch(toggleWishlist(uid))` |
| 빈 상태 | 안내 문구 + 홈 이동 버튼 |

### 6-4. 네비게이션 — 헤더 찜 카운트 배지 (선택)

```
[🛒] [❤️ 3]   ← navbar-auth 영역
```

로그인 여부와 무관하게 찜 개수 표시. 구현 복잡도 낮음 (Redux count 직접 사용).

---

## 7. wishlistSlice 설계

```js
// store.js에 추가
let wishlist = createSlice({
  name: 'wishlist',
  initialState: storedWishlist,   // localStorage에서 복원
  reducers: {
    toggleWishlist(state, action) {
      const uid = action.payload.uid;
      const idx = state.findIndex((item) => item.uid === uid);
      if (idx === -1) {
        state.push(action.payload);  // 추가
      } else {
        state.splice(idx, 1);        // 제거
      }
    },
    clearWishlist(state) {
      return [];
    }
  }
});

export let { toggleWishlist, clearWishlist } = wishlist.actions;
```

---

## 8. localStorage 동기화 방법

Wishlist.jsx 또는 App.jsx에서 `useEffect`로 감지:

```js
const wishlistItems = useSelector((state) => state.wishlist);

useEffect(() => {
  localStorage.setItem('wishlist', JSON.stringify(wishlistItems));
}, [wishlistItems]);
```

---

## 9. 구현 순서

| 단계 | 작업 | 파일 |
|---|---|---|
| 1 | `wishlistSlice` 추가 + localStorage 초기값 | `store.js` |
| 2 | `Wishlist.jsx` 페이지 컴포넌트 생성 | `src/components/Wishlist.jsx` |
| 3 | `/wishlist` 라우트 등록 | `App.jsx` |
| 4 | `Products.jsx`에 하트 버튼 오버레이 추가 | `Products.jsx` |
| 5 | `Detail.jsx`에 찜하기 버튼 추가 | `Detail.jsx` |
| 6 | `MyPage.jsx` 찜 목록 버튼 → `/wishlist` 연결 | `MyPage.jsx` |
| 7 | 스타일 추가 (하트 버튼, 위시리스트 페이지) | `App.css` |

---

## 10. Out of Scope (이번 버전 제외)

| 항목 | 이유 |
|---|---|
| 서버 DB 저장 | 백엔드 없음 |
| 로그인별 위시리스트 분리 | Mock 인증 한계 |
| 찜 공유 기능 (URL) | 우선순위 낮음 |
| 찜 순서 변경 (드래그) | 구현 복잡도 높음 |
| 가격 변동 알림 | 실시간 데이터 없음 |
