---
name: project-ux-patterns
description: 과일 쇼핑몰 프로젝트에서 반복적으로 발견된 UX 안티패턴 및 적용된 개선 결정들
metadata:
  type: project
---

## 핵심 UX 결정 사항

### alert() 완전 제거 방침
브라우저 기본 `alert()`는 이 프로젝트에서 사용 금지. 이유: UI 흐름 차단, 스타일 불가, 모바일에서 UX 파괴적.
대체 패턴:
- 성공 피드백(장바구니 추가): `added` state + 버튼 텍스트/스타일 변경 + `setTimeout` 초기화
- 준비 중 기능 안내: `payToast` state + 인라인 토스트 (`role="status" aria-live="polite"`)
- 회원가입 완료: `success` state + `.login-success` 인라인 메시지 + 2초 후 `navigate('/login')`

**Why:** 기존 코드에 `alert('카카오페이 결제 기능은 준비 중입니다 😊')`, `alert('${name}님, 회원가입이 완료되었습니다!')` 두 곳이 있었음.
**How to apply:** 새 기능에서 사용자 피드백이 필요할 때는 반드시 state 기반 인라인 UI로 구현.

---

### 수량 버튼 disabled 처리 원칙
reducer에서 1 이하 감소를 막더라도, UI 버튼에도 반드시 `disabled={count <= 1}` 처리.
이유: 사용자가 버튼을 눌러도 변화가 없을 때 이유를 모르면 혼란 → 시각적 disabled가 필수.
CSS: `.qty-btn:disabled { opacity: 0.3; cursor: not-allowed; }` — index.css에 이미 정의됨.

---

### 검색 empty state 패턴
`filteredFruit.length === 0 && searchTerm` 조건으로 empty state 표시.
구성: 아이콘 + 검색어 명시 메시지 + 보조 안내 + "전체 보기" CTA 버튼 (`dispatch(clearSearch())`).
클래스: `.search-empty-state`, `.search-empty-btn` (green-500 계열).

**Why:** 빈 배열 시 아무것도 표시하지 않으면 사용자가 오류로 인식하거나 이탈.

---

### 이미지 최적화 규칙
모든 상품 이미지에 `loading="lazy"` 적용 대상:
- `src/components/Products.jsx` — 상품 목록 카드
- `src/components/Cart.jsx` — 장바구니 상품
- `src/components/Detail.jsx` — 상세 페이지 메인 이미지

alt 텍스트 패턴: `alt={title + ' 상품 이미지'}` — 상품명만으로는 이미지 맥락이 불충분하므로 '상품 이미지' 접미사 추가.

---

### 에러 메시지 한국어 톤 가이드
친근하고 구체적인 안내가 원칙. 공식적이거나 단정적인 표현 지양.

| 기존 | 개선 | 이유 |
|---|---|---|
| 모든 항목을 입력해주세요. | 모든 항목을 빠짐없이 입력해주세요. | '빠짐없이'가 더 구체적 |
| 비밀번호는 4자 이상이어야 합니다. | 비밀번호는 4자 이상으로 설정해주세요. | 요청형이 덜 딱딱함 |
| 비밀번호가 일치하지 않습니다. | 비밀번호가 서로 맞지 않아요. 다시 확인해주세요. | 다음 행동 안내 포함 |
| 이미 사용 중인 이메일입니다. | 이미 가입된 이메일이에요. 다른 이메일을 사용하거나 로그인해주세요. | 대안 제시 |

---

### 접근성 최소 기준 (아이콘 전용 버튼)
아이콘/이모지만 있는 버튼에는 반드시 `aria-label` 추가:
- 수량 줄이기: `aria-label={\`${item.name} 수량 줄이기\`}`
- 수량 늘리기: `aria-label={\`${item.name} 수량 늘리기\`}`
- 삭제 버튼(✕): `aria-label={\`${item.name} 삭제\`}`
동적 메시지 영역: `role="alert"` (에러) 또는 `role="status" aria-live="polite"` (성공/알림).
