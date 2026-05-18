import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
// react-redux의 Provider: store를 React Context에 등록하는 컴포넌트
import { Provider } from 'react-redux'
// createStore 또는 configureStore로 생성된 Redux store 인스턴스
import store from './store.js'
import { initMockUsers } from './db/users.js'

initMockUsers()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/*
      Provider는 컴포넌트 트리의 최상위에 배치되어 store를 Context로 공급한다.
      이로써 Provider 하위의 모든 컴포넌트는 useSelector / useDispatch 훅을 통해
      store의 state를 구독하거나 action을 dispatch할 수 있다.
      store prop에 store 인스턴스를 전달하면, 내부적으로 React Context의
      value로 설정되어 컴포넌트 트리 전체에 걸쳐 props drilling 없이 접근 가능해진다.
    */}
    <Provider store={store}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
