# 상품 검색 기능 구현 가이드

## 1. 현재 상태 (As-Is)

| 항목 | 현황 |
|---|---|
| 검색 위치 | 홈 페이지 내 인라인 `<input>` |
| 검색 대상 | `fruit` 배열 **제목(title)** 만 |
| 채소(veggie) 검색 | ❌ 불가 |
| URL 반영 | ❌ 없음 (새로고침 시 검색어 소실) |
| 전용 결과 페이지 | ❌ 없음 |
| 검색어 강조(highlight) | ❌ 없음 |

---

## 2. 목표 (To-Be)

- **통합 검색**: 과일 + 채소 전체 상품 검색
- **검색 대상 필드**: `title`(상품명) + `content`(상품 설명)
- **URL 쿼리 파라미터**: `/search?q=사과` 형태로 공유·북마크 가능
- **전용 검색 결과 페이지**: 홈 레이아웃과 분리
- **빈 결과 처리**: "검색 결과 없음" 안내 문구
- **실시간 필터**: 입력할 때마다 결과 즉시 반영

---

## 3. 구현 방식 결정

### 옵션 A — 홈 페이지 인라인 확장 (현행 유지·확장)
- 기존 `input` 상태를 과일·채소 모두에 적용
- URL 반영 없음, 별도 페이지 없음
- **단점**: 검색 중 스크롤이 홈 전체에 걸림, URL 공유 불가

### 옵션 B — 전용 `/search` 페이지 + URL 쿼리 파라미터 ✅ 권장
- `useSearchParams`로 URL `?q=키워드` 읽고 쓰기
- 헤더 검색창 → 엔터/버튼 클릭 시 `/search?q=키워드`로 이동
- 검색 결과 페이지에서 과일·채소 통합 표시
- **장점**: URL 공유 가능, 홈 페이지 오염 없음, 확장성 우수

→ **옵션 B**로 구현한다.

---

## 4. 파일 구성

```
변경
├── src/App.jsx                   # 헤더 검색창 추가, /search 라우트 등록
└── src/App.css                   # 검색창·결과 페이지 스타일

신규
└── src/components/SearchPage.jsx # 검색 결과 전용 페이지 컴포넌트
```

---

## 5. 데이터 통합 전략

과일(`fruit.js`)과 채소(`veggie.js`)의 스키마가 동일하므로
`SearchPage.jsx` 내에서 두 배열을 합산하여 검색한다.

```js
import fruitData from '../db/fruit';
import veggieData from '../db/veggie';

// 카테고리 구분을 위해 category 필드 추가
const allProducts = [
  ...fruitData.map((p) => ({ ...p, category: '과일' })),
  ...veggieData.map((p) => ({ ...p, category: '채소' })),
];
```

> **주의**: veggie의 동적 로드(axios) 항목은 초기 로컬 데이터만 포함된다.
> 동적 로드 항목까지 검색하려면 Redux나 Context로 veggie 상태를 전역 관리해야 한다.
> 현재 버전은 로컬 초기 데이터(6개)만 검색한다.

---

## 6. 검색 로직

```js
const query = searchParams.get('q')?.trim().toLowerCase() || '';

const results = allProducts.filter((item) =>
  item.title.toLowerCase().includes(query) ||
  item.content.toLowerCase().includes(query)
);
```

- `title` + `content` 양쪽 모두 검색
- 대소문자 무시 (`toLowerCase`)
- 공백만 입력 시 전체 상품 표시

---

## 7. 헤더 검색창 동작

```
[헤더 좌측: 브랜드]  [중앙: nav links]  [우측: 검색창 🔍] [auth 영역]
```

1. 검색창에 키워드 입력
2. `Enter` 또는 🔍 버튼 클릭
3. `navigate('/search?q=' + keyword)`로 이동
4. SearchPage에서 URL의 `q` 값을 읽어 결과 렌더링

---

## 8. SearchPage 레이아웃

```
/search?q=사과

┌─────────────────────────────────────┐
│  🔍  "사과" 검색 결과 — 2건          │
├──────────────┬──────────────────────┤
│ [과일] [채소] │  상품 카드 그리드      │  ← 카테고리 탭 (선택 구현)
│ (카테고리 탭) │  ProductCard 재사용   │
└──────────────┴──────────────────────┘
│  검색 결과 없을 때                   │
│  🔍 '키워드'에 대한 결과가 없습니다.  │
└─────────────────────────────────────┘
```

---

## 9. 구현 순서

| 단계 | 작업 | 파일 |
|---|---|---|
| 1 | `SearchPage.jsx` 생성 — URL 파라미터 읽기, 통합 필터, 결과 렌더링 | `src/components/SearchPage.jsx` |
| 2 | 헤더에 검색 `<input>` 추가 — 엔터/버튼으로 navigate | `src/App.jsx` |
| 3 | `/search` 라우트 등록 | `src/App.jsx` |
| 4 | 기존 홈 인라인 검색은 유지 (과일만 필터, 현행 동작 보존) | `src/App.jsx` |
| 5 | 스타일 추가 | `src/App.css` |

---

## 10. 재사용 컴포넌트

- `Products` 컴포넌트(`src/components/Products.jsx`)를 검색 결과 카드로 그대로 재사용
- `category` 배지(과일/채소) 표시는 SearchPage 내에서 감싸는 방식으로 추가

---

## 11. Out of Scope (이번 구현 제외)

| 항목 | 이유 |
|---|---|
| 검색어 자동완성(autocomplete) | 별도 상태·라이브러리 필요 |
| 검색어 하이라이트 | 구현 복잡도 대비 우선순위 낮음 |
| 동적 로드 veggie 포함 | veggie 전역 상태 관리 선행 필요 |
| 가격 범위 필터 | 2차 개발에서 추가 |
| 검색 히스토리 | localStorage 연동 필요 |
