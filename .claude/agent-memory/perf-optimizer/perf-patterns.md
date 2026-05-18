---
name: perf-patterns
description: 이 코드베이스에서 확인된 반복 성능 패턴과 적용된 수정 결정
metadata:
  type: feedback
---

## Redux 구독 패턴
useSelector((state) => state) 전체 구독은 이 프로젝트에서 반복적으로 등장하는 문제.
Cart.jsx에서 발견 후 수정. 다른 컴포넌트 작업 시 동일 패턴 먼저 확인할 것.

**Why:** 전체 store 구독은 어떤 slice가 변경되어도 리렌더를 유발함.
**How to apply:** 새 컴포넌트 코드 리뷰 시 useSelector 인자가 state 전체를 반환하는지 확인.

## localStorage 중복 저장
store.subscribe (store.js)에서 이미 products를 저장하므로, 컴포넌트 useEffect에서 추가 저장하면 dispatch당 최대 3번 저장.
AdminPage.jsx, MyPage.jsx에서 확인 후 제거.

**Why:** 동일 데이터를 여러 곳에서 저장하면 불필요한 I/O와 순서 의존성 문제 발생.
**How to apply:** 앞으로 localStorage 저장 로직은 store.subscribe 한 곳에서만 처리.

## reducer 순수성
reducer 내 console.log, alert, 랜덤 함수 등은 순수성 위반. decreaseCount에서 발견.
**How to apply:** reducer 코드 리뷰 시 side effect 키워드(console, alert, Math.random, Date.now) 검색.

## App.jsx SSOT 파괴 패턴
Redux state를 useState로 복사한 뒤 useEffect로 동기화하는 패턴.
관리자 상품 변경 시 동기화 지연 및 정렬 리셋 버그 발생.
useMemo 파생값으로 교체 시 SSOT 유지 + 불필요한 state/useEffect 제거.

**How to apply:** 로컬 state가 Redux state의 복사본인지 확인. 파생 데이터는 useMemo로 처리.
