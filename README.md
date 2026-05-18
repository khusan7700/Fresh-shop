## Redux (리덕스) 개념 및 사용법

### Redux란?

Redux는 **전역 상태 관리 라이브러리**입니다.

React에서 데이터(state)는 부모 → 자식 방향으로만 전달됩니다. 컴포넌트가 많아지면 멀리 떨어진 컴포넌트끼리 데이터를 주고받기 위해 중간 컴포넌트들을 모두 거쳐야 하는 **Props Drilling** 문제가 생깁니다.

Redux는 **Store(저장소)** 라는 별도 공간에 데이터를 보관하고, 어느 컴포넌트에서든 직접 꺼내 쓸 수 있게 해줍니다.

```
[Props Drilling 문제]                [Redux 해결]

App                                  Store ← 전역 저장소
 └─ A                                  ↑↓        ↑↓
     └─ B                            App        Cart
         └─ C (데이터 필요)          (어디서든 직접 접근)
  A, B는 데이터가 필요없어도
  C에게 전달하기 위해 받아야 함
```

---

### Redux 핵심 개념

| 용어 | 설명 |
|------|------|
| **Store** | 전역 상태를 보관하는 저장소 |
| **Slice** | 특정 기능의 상태와 변경 함수를 묶은 단위 |
| **Reducer** | 상태를 실제로 변경하는 함수 |
| **Action** | "상태를 어떻게 바꿀지" 명령 (dispatch로 전달) |
| **payload** | Action과 함께 보내는 데이터 값 |
| **dispatch** | Reducer에게 Action을 전달하는 함수 |
| **useSelector** | 컴포넌트에서 Store의 상태를 읽어오는 Hook |
| **useDispatch** | 컴포넌트에서 dispatch를 사용하기 위한 Hook |

---

### 이 프로젝트에서의 Redux 구조

**[src/store.js](src/store.js)** — Store 정의

```js
import { configureStore, createSlice } from '@reduxjs/toolkit'

// Slice 생성: 상태 이름, 초기값, 변경 함수를 한 번에 정의
let cart = createSlice({
  name: 'cart',
  initialState: [ { id: 1, name: '수박', count: 2 }, ... ],
  reducers: {
    addCount(state, action) { state[...].count++ },   // 수량 증가
    deleteItem(state, action) { state.splice(...) },   // 상품 삭제
  }
})

export let { addCount, deleteItem } = cart.actions  // Action 내보내기

export default configureStore({
  reducer: { cart: cart.reducer }                   // Store에 등록
})
```

**[src/main.jsx](src/main.jsx)** — 전체 앱을 Provider로 감싸기

```jsx
import { Provider } from 'react-redux'
import store from './store.js'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>   {/* 모든 컴포넌트에서 Store 접근 가능 */}
    <App />
  </Provider>
)
```

---

### 컴포넌트에서 Redux 사용법

**상태 읽기 — `useSelector`**

```jsx
import { useSelector } from 'react-redux'

function Cart() {
  const cartItems = useSelector((state) => state.cart)  // store.cart 가져오기
  return <div>{cartItems.map(item => <p>{item.name}</p>)}</div>
}
```

**상태 변경 — `useDispatch`**

```jsx
import { useDispatch } from 'react-redux'
import { addCount, deleteItem } from '../store'

function CartItem({ id }) {
  const dispatch = useDispatch()

  return (
    <div>
      <button onClick={() => dispatch(addCount(id))}>+</button>       {/* id를 payload로 전달 */}
      <button onClick={() => dispatch(deleteItem(id))}>삭제</button>
    </div>
  )
}
```

---

### Redux 데이터 흐름 요약

```
컴포넌트에서 dispatch(action) 호출
         ↓
    Store의 Reducer 실행 (상태 변경)
         ↓
    useSelector로 읽는 모든 컴포넌트 자동 리렌더링
```

---

## 프로젝트 라이브러리 설치 가이드

본 프로젝트에 필요한 라이브러리 목록과 설치 명령어입니다. 
어떤 역할을 하는 라이브러리인지 주석(`#`)으로 설명이 포함되어 있습니다. 터미널에 복사해서 붙여넣기 하여 사용할 수 있습니다.

### 1. React 기본 코어 패키지
*Vite 프로젝트의 경우 `react`와 `react-dom`이 이미 기본으로 설치되어 있으며, `react-scripts`는 사용하지 않으므로 별도로 설치할 필요가 없습니다.*

### 2. 라우팅 (페이지 이동)
```bash
# react-router-dom: React에서 여러 페이지를 만들고 페이지 간 이동을 구현하기 위한 라우터
npm install react-router-dom
```

### 3. 전역 상태 관리 (Redux)
```bash
# @reduxjs/toolkit: 복잡한 Redux 설정을 더 쉽고 간편하게 사용할 수 있게 해주는 공식 툴킷
# react-redux: React 컴포넌트와 Redux 스토어를 쉽게 연결해주는 라이브러리
npm install @reduxjs/toolkit react-redux
```

### 4. 서버 통신 (API 요청)
```bash
# axios: Promise 기반의 HTTP 통신 라이브러리 (백엔드 서버와 데이터를 주고받을 때 사용)
npm install axios
```

### 5. UI 및 스타일링
```bash
# bootstrap: 반응형 웹을 쉽게 만들 수 있는 UI 프레임워크 (기본 CSS)
# react-bootstrap: Bootstrap의 기능들을 React 컴포넌트 형태로 제공하는 라이브러리
# styled-components: JS 파일 안에서 직접 CSS를 작성할 수 있게 해주는 CSS-in-JS 라이브러리
npm install bootstrap react-bootstrap styled-components
```
