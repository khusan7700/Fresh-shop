# CLAUDE.md

이 파일은 이 저장소에서 작업하는 Claude Code(claude.ai/code)에게 지침을 제공합니다.

---

## CLAUDE.md 계층 구조 원칙

이 파일은 **이 프로젝트에 특화된 내용만** 기술한다.
범용 원칙(워크플로우, 네이밍 컨벤션, 브랜치 전략 등)은 `~/.claude/CLAUDE.md`(전역)에 작성하고
이 파일에는 중복 기술하지 않는다.

```
~/.claude/CLAUDE.md          ← 전역: 워크플로우, 코드 스타일, 브랜치 전략 등 모든 프로젝트 공통
└── fruit-shop/CLAUDE.md     ← 프로젝트 특화: 기술 스택, 폴더 구조, 명령어, 개발 범위
```

---

# 과일 쇼핑몰 (Fruit Shop)

React 기반의 과일 온라인 쇼핑몰 프론트엔드 애플리케이션

## Project Overview

과일 전문 온라인 쇼핑몰 프론트엔드 SPA. 상세 내용은 [`docs/PRD.md`](./docs/PRD.md) 참조.

## Out of Scope

→ [`docs/PRD.md` — Section 7. Out of Scope](./docs/PRD.md) 참조.

## Commands

```bash
# 의존성 전체 설치 (클론 후)
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build

# 빌드 결과 미리보기
npm run preview

# 린트
npm run lint
```

## Tech Stack

- **빌드 도구**: Vite
- **UI 프레임워크**: React 19
- **스타일링**: TailwindCSS v4
- **라우팅**: React Router DOM v6.4+ (`createBrowserRouter` Data API 방식)
- **상태 관리**: Redux Toolkit + React Redux (전역 상태, props drilling 최소화)
- **슬라이더**: Swiper
- **아이콘**: React Icons
- **언어**: JavaScript (JSX)
- **아키텍처**: 컴포넌트 기반 SPA — 페이지(pages)와 공통 컴포넌트(components)를 분리하고, 전역 상태는 Redux slice 단위로 관리

```
src/
├── components/      # 재사용 공통 컴포넌트 (Header, Slider, ProductCard 등)
├── pages/           # 라우트 단위 페이지 (Home, Detail, Cart)
├── store/           # Redux store 및 slice (cartSlice 등)
├── data/
│   └── fruits.json  # 과일 상품 JSON 데이터
└── main.jsx         # 앱 진입점 (createBrowserRouter 등록)

public/
└── images/          # 과일 상품 이미지 정적 파일
```

## Code Style

> 네이밍, 컴포넌트 원칙, 상태 관리, 스타일링, 브랜치 전략은 `~/.claude/CLAUDE.md`(전역) 참조.

### 이 프로젝트 특화 규칙
- Redux slice·action 네이밍: camelCase (`cartSlice`, `addToCart`)
- 전역 상태는 Redux Toolkit slice 단위로 관리 (`src/store/`)
- 스타일링: TailwindCSS v4 유틸리티 클래스 사용

## WORK.md 관리 규칙

`docs/WORK.md`는 **현재 진행 중이거나 앞으로 할 작업만** 관리한다.

### Claude가 반드시 해야 하는 행동
1. **작업 시작 전**: `docs/WORK.md`의 `## 진행 예정`에 작업 항목을 추가한다.
2. **작업 완료 후**:
   - 완료 항목을 `docs/WORK.md`에서 **제거**한다.
   - 해당 항목을 `docs/HISTORY.md`로 **이동**한다 (날짜 포함).
3. **기술적 결정이 생겼을 때**: `docs/WORK.md`의 `## 결정 사항`에 항목과 이유를 기록한다.

### WORK.md에 두지 않는 것
- 완료된 작업 내역 → `docs/HISTORY.md`로 이동
- 기능 요구사항 → `docs/PRD.md` 참조

## HISTORY.md 관리 규칙

`docs/HISTORY.md`는 **완료된 작업의 전체 이력**을 담는다.

### Claude가 반드시 해야 하는 행동
- 작업 완료 시 즉시 `docs/HISTORY.md`에 기록한다.
- 기록 형식: **날짜 / 작업 제목 / 주요 변경 파일 및 내용**
- `docs/WORK.md`에서 제거한 완료 항목을 그대로 옮기되, 날짜를 반드시 포함한다.

## 작업 조회 규칙
- **"다음 작업은?"** 또는 **"앞으로 할 작업은?"** 이라고 물으면
  → `docs/WORK.md`를 먼저 읽고 답한다.
- **"이전에 한 작업은?"** 또는 **"완료한 작업은?"** 이라고 물으면
  → `docs/HISTORY.md`를 참고하라고 안내한다.

## 문서 파일 역할

| 파일 | 역할 |
|---|---|
| `docs/PRD.md` | 제품 요구사항 정의서 — 목표, 유저 스토리, 기능 명세, Out of Scope |
| `docs/DESIGN.md` | 디자인 가이드 — 색상 토큰, 타이포그래피, 컴포넌트 스펙 |
| `docs/DESIGN_WORKFLOW.md` | Figma · Stitch 활용 워크플로우 |
| `docs/WORK.md` | 현재 작업 현황 및 앞으로 할 일 |
| `docs/HISTORY.md` | 완료된 작업 기록 |

## Development Notes

### 개발 현황

| 항목 | 상태 |
|---|---|
| 프로젝트 생성 및 라이브러리 설치 | ✅ 완료 |
| 폴더 구조 생성 및 초기 설정 | ✅ 완료 |
| 홈 페이지 (슬라이더, 카테고리 필터, 상품 목록) | ✅ 완료 |
| 상품 상세 페이지 | ✅ 완료 |
| 장바구니 페이지 | ✅ 완료 |
| 로그인 페이지 + Mock 인증 (authSlice) | ⬜ 미구현 |
| 헤더 로그인/로그아웃 버튼 연동 | ⬜ 미구현 |
| 실제 상품 이미지 적용 | ⬜ 미구현 (Out of Scope) |
| 결제 기능 | ⬜ 미구현 (Out of Scope) |
