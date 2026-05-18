# Design Guide — 과일가게

**최초 작성**: 2026-05-14  
**대상 프로젝트**: fruit-shop (React + TailwindCSS v4)

---

## 1. 디자인 레퍼런스

| 용도 | 피그마 URL | 비고 |
|---|---|---|
| 카테고리 페이지 참고 | [EasyMart — Category page/Style1](https://www.figma.com/design/LU7QvSqTBXnaWaIUEwWUjR/EasyMart--E-Commerce---100--FREE--Online-Store-UI-UX-Design---Complete-Responsive-Website---Community-?node-id=6638-84876) | 레이아웃·구조 참고용 |
| 로그인 페이지 참고 | [E-Commerce App Design — Login page](https://www.figma.com/design/eq7SWsGsGlFHOnhQZdj8Nv/E-Commerce-App-Design--Community-?node-id=2-721) | 레이아웃 유지, 색상 교체 |

---

## 2. 색상 토큰

현재 코드에서 실제로 사용 중인 색상 체계. TailwindCSS v4 기본 팔레트를 그대로 사용한다.

### 브랜드 색상

| 역할 | Tailwind 클래스 | Hex | 사용처 |
|---|---|---|---|
| Primary | `green-500` | #22c55e | 버튼, 로고, 링크 hover, 배지 활성 |
| Primary Dark | `green-600` | #16a34a | 버튼 hover 상태 |
| Primary Light | `green-100` | #dcfce7 | 국내산 배지 배경 |
| Primary Text | `green-700` | #15803d | 국내산 배지 텍스트 |

### 텍스트 색상

| 역할 | Tailwind 클래스 | Hex | 사용처 |
|---|---|---|---|
| Text Main | `gray-900` | #111827 | 제목, 상품명, 금액 |
| Text Sub | `gray-600` | #4b5563 | 본문, 내비게이션 |
| Text Muted | `gray-500` | #6b7280 | 단위, 보조 설명 |
| Text Placeholder | `gray-400` | #9ca3af | placeholder, 날짜, 부가 정보 |

### 배경 · 경계선

| 역할 | Tailwind 클래스 | Hex | 사용처 |
|---|---|---|---|
| Page BG | `white` | #ffffff | 페이지 기본 배경 |
| Card BG | `white` | #ffffff | 카드 컴포넌트 배경 |
| Surface BG | `gray-50` | #f9fafb | 상품 이미지 영역 배경 |
| Border Default | `gray-100` | #f3f4f6 | 카드 테두리 |
| Border Medium | `gray-200` | #e5e7eb | 입력 필드, 버튼 테두리 |

### 상태 색상

| 역할 | Tailwind 클래스 | Hex | 사용처 |
|---|---|---|---|
| Danger | `red-500` | #ef4444 | 장바구니 배지, 재고 부족 경고 |
| Success | `green-500` | #22c55e | 유효성 체크, 무료배송 표시 |
| Secondary Badge BG | `blue-100` | #dbeafe | 수입산 배지 배경 |
| Secondary Badge Text | `blue-700` | #1d4ed8 | 수입산 배지 텍스트 |

---

## 3. 타이포그래피

현재 프로젝트는 별도 웹폰트 없이 Tailwind 기본 시스템 폰트를 사용한다.

### 크기 스케일

| 역할 | Tailwind 클래스 | 크기 | 사용처 |
|---|---|---|---|
| Display | `text-3xl font-bold` | 30px | 상세 페이지 상품명, 가격 |
| Headline | `text-2xl font-bold` | 24px | 페이지 제목, 로고 |
| Title | `text-lg font-bold` | 18px | 합계 금액 |
| Body | `text-base font-bold` | 16px | 상품 카드 상품명 |
| Body Sub | `text-sm` | 14px | 본문, 버튼 텍스트, 내비게이션 |
| Caption | `text-xs` | 12px | 배지, 부가 설명 |

### 굵기 기준

| 용도 | 클래스 |
|---|---|
| 제목·금액 강조 | `font-bold` |
| 버튼·배지·네비 | `font-semibold` |
| 본문·입력 | `font-medium` (필요 시) |
| 일반 | 기본값 |

---

## 4. 간격 & 레이아웃

### 페이지 컨테이너

| 항목 | 값 | 클래스 |
|---|---|---|
| 최대 너비 (기본) | 72rem | `max-w-6xl mx-auto px-4` |
| 최대 너비 (좁은 페이지) | 56~64rem | `max-w-4xl` / `max-w-5xl` |
| 수평 패딩 | 16px | `px-4` |
| 섹션 수직 패딩 | 32~40px | `py-8` / `py-10` |

### 헤더

| 항목 | 값 |
|---|---|
| 높이 | `h-16` (64px) |
| 위치 | `sticky top-0 z-50` |
| 배경 | `bg-white border-b border-gray-200 shadow-sm` |

### 그리드 (상품 목록)

| 브레이크포인트 | 컬럼 수 |
|---|---|
| 기본 (모바일) | 2열 |
| `sm` (640px~) | 3열 |
| `lg` (1024px~) | 4열 |
| `xl` (1280px~) | 5열 |

---

## 5. 공통 컴포넌트 스펙

### 카드

```
bg-white rounded-2xl shadow-sm border border-gray-100
```

hover 시: `hover:shadow-md hover:-translate-y-1 transition-all duration-200`

### 버튼 — Primary (초록 채움)

```
bg-green-500 hover:bg-green-600 text-white font-semibold
py-3 rounded-full (또는 rounded-2xl) transition-colors shadow-sm
```

### 버튼 — Secondary (테두리)

```
border border-gray-200 hover:border-green-400
text-gray-600 hover:text-green-600
font-semibold py-3 rounded-2xl transition-colors
```

### 배지 — 국내산

```
bg-green-100 text-green-700 text-xs font-medium px-2 py-0.5 rounded-full
```

### 배지 — 수입산

```
bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded-full
```

### 수량 조절 컨트롤

```
flex items-center border border-gray-200 rounded-full overflow-hidden
버튼: w-8 h-8 (또는 w-9 h-9) flex items-center justify-center
      text-gray-500 hover:bg-gray-100 disabled:opacity-30
```

### 입력 필드 (로그인 페이지 기준)

```
bg-white rounded shadow-[0px_1px_8px_0px_rgba(0,0,0,0.05)]
border border-gray-200 h-16 px-4
label: text-xs text-gray-400
input: text-sm text-gray-900
```

---

## 6. 반응형 브레이크포인트

Tailwind 기본 브레이크포인트를 그대로 사용한다.

| 이름 | 너비 | 주요 레이아웃 변화 |
|---|---|---|
| (기본) | 0~639px | 1열 폼, 2열 그리드, 세로 스택 |
| `sm` | 640px~ | 3열 그리드 |
| `md` | 768px~ | 상세 페이지 가로 분할 (이미지 + 정보) |
| `lg` | 1024px~ | 4열 그리드, 장바구니 사이드바 분리 |
| `xl` | 1280px~ | 5열 그리드 |

---

## 7. 토큰 마이그레이션 전략

| 대상 | 방식 | 이유 |
|---|---|---|
| 기존 컴포넌트 (Header, ProductCard, Home, Detail, Cart) | 하드코딩 유지 (`green-500` 등) | 동작 중인 코드 불필요하게 건드리지 않음 |
| 신규 컴포넌트 (Login 페이지~) | `@theme` 토큰 사용 (`bg-primary` 등) | 새 기준 적용 시작점 |

---

## 8. 피그마 → 코드 변환 노트

### 7-1. 로그인 페이지

**참고 피그마**: E-Commerce App Design — Login page (node-id: 2:721)

#### 유지하는 것 (레이아웃 형태)

| 요소 | 유지 내용 |
|---|---|
| 이메일 입력 필드 | 라벨이 위에 작게 있고 값이 아래에 표시되는 float label 구조 |
| 비밀번호 입력 필드 | 이메일 필드 바로 아래 동일 스타일 |
| Forgot password 링크 | 비밀번호 필드 오른쪽 아래 정렬 |
| LOGIN 버튼 | 풀너비, 크게, 필드 아래 위치 |
| 소셜 로그인 섹션 | "Or login with social account" 텍스트 + Google / Facebook 아이콘 버튼 |
| 타이포그래피 계층 | 큰 페이지 제목(Login) → 필드 라벨(small) → 버튼 텍스트(medium) |

#### 교체하는 것 (우리 쇼핑몰 색상·컨셉 적용)

| 피그마 원본 | 우리 쇼핑몰 적용값 | 이유 |
|---|---|---|
| Primary `#DB3022` (빨간) | `green-500` (#22c55e) | 브랜드 Primary 색상 통일 |
| 배경 `#F9F9F9` | `gray-50` / `white` | 기존 페이지 배경과 통일 |
| 텍스트 `#222222` | `gray-900` | 기존 텍스트 색상과 통일 |
| 텍스트 회색 `#9B9B9B` | `gray-400` | 기존 muted 색상과 통일 |
| Success 초록 `#2AA952` | `green-500` | Primary와 동일색으로 단순화 |
| 폰트 Metropolis | 시스템 기본폰트 | 웹폰트 미설치, 기존 프로젝트와 통일 |
| 375px 고정 레이아웃 | 반응형 (최대 `max-w-md` 중앙 정렬) | 웹 SPA 기준 반응형 대응 |
| 모바일 상태바 | 제거 | 웹 브라우저 환경이므로 불필요 |
| 뒤로가기(`<`) 아이콘 | `FiArrowLeft` (react-icons) | 기존 아이콘 라이브러리 통일 |
