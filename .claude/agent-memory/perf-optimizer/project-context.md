---
name: project-context
description: Fruit shop SPA 기술 스택, 폴더 구조, 완료된 최적화 이력 요약
metadata:
  type: project
---

React 19 + Vite + TailwindCSS v4 + Redux Toolkit + React Router DOM v6.4 기반 과일 쇼핑몰 SPA.

**Why:** 과일 쇼핑몰 학습 프로젝트. 관리자/유저 권한 분리, localStorage 지속 상태, Mock 인증 포함.

**How to apply:** 최적화 제안 시 TypeScript 전환 금지, Redux slice 명명 camelCase 유지, TailwindCSS v4 유틸리티 클래스 유지.

## 2026-05-18 최적화 완료 항목
- cart initialState 더미 데이터 제거 → `[]`
- reducer 순수성 복원 (decreaseCount에서 alert/console.log 제거)
- addItem에 count payload 지원 추가
- Cart.jsx: useSelector 전체 구독 → 개별 slice 3개 구독
- Cart.jsx: getPrice O(N) find → useMemo priceById Map + useCallback
- Detail.jsx: qty번 dispatch loop → 단일 dispatch
- Detail.jsx: paramId 변경 시 로컬 state 초기화 useEffect 추가
- App.jsx: 로컬 fruit state + 동기화 useEffect 제거 → useMemo 파생값 (SSOT 복원)
- App.jsx: 인라인 filter() → filteredFruit/filteredVeggie useMemo 캐시
- AdminPage.jsx, MyPage.jsx: 중복 localStorage 저장 useEffect 제거
