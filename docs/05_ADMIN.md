# 관리자 페이지 기능 명세

## 1. 관리자 계정

| 항목 | 값 |
|---|---|
| 이메일 | `admin@abc.com` |
| 비밀번호 | `admin1234` |
| 구분 방식 | Mock users에 `role: 'admin'` 필드 추가 |

로그인 시 `role` 필드를 Redux `currentUser`에 포함.
일반 계정은 `role` 없음(undefined).

---

## 2. 진입 흐름

```
admin@abc.com 로그인
    → 헤더 우측 [관리자] 버튼 노출 (role === 'admin' 조건)
    → 클릭 → /admin 이동
    → 상품 관리 페이지
```

비관리자·비로그인 상태에서 `/admin` 직접 접근 → 홈(`/`)으로 리다이렉트.

---

## 3. 상품 데이터 관리 방식

### 기존 문제
`src/db/fruit.js`는 정적 JS 파일 → 런타임 수정 불가.

### 해결: localStorage + Redux productsSlice

```
앱 최초 실행
    └─ initProducts() → localStorage 'products'가 없으면 fruit.js 데이터 주입

이후 모든 상품 CRUD
    └─ Redux productsSlice 경유 → localStorage 'products' 동기화

홈 페이지
    └─ Redux products slice를 useSelector로 읽어 렌더링
       (기존 정적 data 변수 대신)
```

`initMockUsers()`와 동일한 패턴.

---

## 4. 파일 구성

```
변경
├── src/db/users.js           # admin 계정 추가 + initProducts() 추가
├── src/main.jsx              # initProducts() 호출
├── src/store.js              # productsSlice 추가, login 액션에 role 포함
├── src/App.jsx               # [관리자] 버튼, /admin 라우트, products useSelector
└── src/App.css               # 관리자 페이지 스타일

신규
└── src/components/AdminPage.jsx   # 상품 CRUD 관리 페이지
```

---

## 5. productsSlice 설계

```js
{
  name: 'products',
  initialState: localStorage의 'products' || fruit.js 데이터,
  reducers:
    addProduct(state, action)     // 상품 추가 (id: Date.now())
    updateProduct(state, action)  // 상품 수정 (id 기준)
    deleteProduct(state, action)  // 상품 삭제 (id 기준)
}
```

변경 시 `useEffect`로 localStorage 동기화:
```js
useEffect(() => {
  localStorage.setItem('products', JSON.stringify(products));
}, [products]);
```

---

## 6. 관리자 페이지 UI (/admin)

```
┌─────────────────────────────────────────────┐
│  🍎 과일농장 관리자          [홈으로 돌아가기] │
├─────────────────────────────────────────────┤
│  상품 관리                    [+ 상품 추가]   │
├────┬──────┬────────┬────────┬───────────────┤
│ ID │ 이름 │  가격  │ 칼로리 │    액션       │
├────┼──────┼────────┼────────┼───────────────┤
│  1 │ 수박 │ 29,000 │ 30kcal │ [수정] [삭제] │
│  2 │ 참외 │ 16,900 │ 31kcal │ [수정] [삭제] │
│ .. │  ..  │   ..   │   ..   │ [수정] [삭제] │
└────┴──────┴────────┴────────┴───────────────┘

[상품 추가 / 수정 폼]
  - 상품명 *
  - 가격 * (숫자)
  - 칼로리 (숫자)
  - 상품 설명 *
  - 이미지 경로 (선택, 기본값 placeholder)
  [저장] [취소]
```

---

## 7. 헤더 [관리자] 버튼 위치

```
[홍길동님] [마이페이지] [관리자] [로그아웃]
                         ↑ role === 'admin'일 때만 표시
```

---

## 8. Out of Scope

| 항목 | 이유 |
|---|---|
| 이미지 파일 업로드 | 서버 없음, 경로 텍스트 입력으로 대체 |
| 채소(veggie) 관리 | 동적 로드 구조 상이, 1차 버전 제외 |
| 관리자 전용 회원 관리 | 우선순위 낮음 |
| 변경 이력 기록 | 복잡도 대비 효용 낮음 |
