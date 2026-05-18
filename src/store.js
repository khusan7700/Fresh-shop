import { configureStore, createSlice } from '@reduxjs/toolkit'
import fruitData from './db/fruit.js'

// 상품 데이터: localStorage 우선 + fruit.js 신규 항목 자동 병합
const storedProducts = JSON.parse(localStorage.getItem('products') || 'null');
if (!storedProducts) {
  localStorage.setItem('products', JSON.stringify(fruitData));
} else {
  const storedIds = new Set(storedProducts.map((p) => p.id));
  const newItems  = fruitData.filter((p) => !storedIds.has(p.id));
  if (newItems.length > 0) {
    const merged = [...storedProducts, ...newItems];
    localStorage.setItem('products', JSON.stringify(merged));
  }
}

let products = createSlice({
  name: 'products',
  initialState: storedProducts || fruitData,
  reducers: {
    addProduct(state, action) {
      state.push({ ...action.payload, id: Date.now() });
    },
    updateProduct(state, action) {
      const idx = state.findIndex((p) => p.id === action.payload.id);
      if (idx !== -1) state[idx] = action.payload;
    },
    deleteProduct(state, action) {
      return state.filter((p) => p.id !== action.payload);
    },
  }
});

export let { addProduct, updateProduct, deleteProduct } = products.actions;

// 로그인 사용자 — favorites보다 먼저 선언해야 함
let storedUser = JSON.parse(localStorage.getItem('loggedInUser') || 'null');
if (storedUser?.email === 'admin@abc.com' && storedUser?.role !== 'admin') {
  storedUser = { ...storedUser, role: 'admin' };
  localStorage.setItem('loggedInUser', JSON.stringify(storedUser));
}

// 찜 목록 — 사용자별 분리 저장
const _favKey = (email) => `favorites_${email}`;
const _initFavs = storedUser
  ? JSON.parse(localStorage.getItem(_favKey(storedUser.email)) || '[]')
  : [];

let favorites = createSlice({
  name: 'favorites',
  initialState: _initFavs,
  reducers: {
    toggleFavorite(state, action) {
      const idx = state.indexOf(action.payload);
      if (idx !== -1) state.splice(idx, 1);
      else state.push(action.payload);
    },
    setFavorites(_state, action) {
      return action.payload;
    },
  },
});
export let { toggleFavorite, setFavorites } = favorites.actions;

// 검색어 전역 상태 (Header → Home AND 조건 필터용)
let search = createSlice({
  name: 'search',
  initialState: { searchTerm: '' },
  reducers: {
    setSearchTerm(state, action) {
      state.searchTerm = action.payload;
    },
    clearSearch(state) {
      state.searchTerm = '';
    }
  }
});

export let { setSearchTerm, clearSearch } = search.actions;

// 'user'라는 이름의 상태 만들기
let user = createSlice({
    name : 'user',
    initialState : {
      name : storedUser?.name || '홍길동',
      age : 20,
      isLoggedIn : !!storedUser,
      currentUser : storedUser
    },
    reducers :{
      changeName(state){ // 이름을 '손오공'으로 바꾸는 함수
        state.name = '손오공'
      },

    // 나이를 전달받은 숫자만큼 올려주는 함수
      increase(state, action){
        state.age += action.payload
      },

      // 로그인: 사용자 정보를 상태에 저장 (role 포함)
      login(state, action) {
        state.isLoggedIn = true;
        state.currentUser = action.payload;
        state.name = action.payload.name;
      },

      // 로그아웃: 사용자 정보를 초기화
      logout(state) {
        state.isLoggedIn = false;
        state.currentUser = null;
        state.name = '홍길동';
      },

      // 이름 변경: Redux 상태 업데이트
      updateUser(state, action) {
        state.name = action.payload.name;
        state.currentUser = { ...state.currentUser, ...action.payload };
      }
    }
  })

// 위에서 만든 함수들 밖에서도 쓸 수 있게 내보내기
export let { changeName, increase, login, logout, updateUser } = user.actions

// 'cart'라는 이름의 상태 만들기 (장바구니)
let cart = createSlice({
    name : 'cart',
    initialState : [],
    reducers : {
     // 상품 수량 1개 늘리기
     addCount(state, action) {
        let num = state.findIndex((a) => {
          return a.id === action.payload;
      });
      state[num].count++;
    },
      // 상품 수량 1개 줄이기 (count가 1 이하면 감소하지 않음)
    decreaseCount(state, action) {
      let num = state.findIndex((a) => {
        return a.id === action.payload;
      });
      if (state[num].count > 1) {
        state[num].count--;
      }
    },
     // 장바구니에 상품 추가하기, 이미 있으면 count만큼 추가, 없으면 새로 추가
    addItem(state, action) {
      const incoming = action.payload;
      const idx = state.findIndex((a) => a.id === incoming.id);
      if (idx !== -1) {
        state[idx].count += incoming.count ?? 1;
      } else {
        state.push({ ...incoming, count: incoming.count ?? 1 });
      }
    },
 // 장바구니에서 상품 삭제하기
    deleteItem(state, action) {
      let num = state.findIndex((a) => {
        return a.id === action.payload;
      });
      state.splice(num, 1);
    },
      // 이름순으로 상품 정렬하기
    sortName(state, action) {
      state.sort((a, b) => (a.name > b.name ? 1 : -1));
    }
    }
  })


// cart 함수들도 밖에서 쓸 수 있게 내보내기
export let { addCount, decreaseCount, addItem, deleteItem, sortName } = cart.actions;



// 실제로 Redux에 등록해주는 부분
const store = configureStore({
    reducer: {
      user: user.reducer,
      cart: cart.reducer,
      search: search.reducer,
      products: products.reducer,
      favorites: favorites.reducer,
    },
  });

// products는 전역 저장, favorites는 로그인 사용자별 저장
store.subscribe(() => {
  const s = store.getState();
  localStorage.setItem('products', JSON.stringify(s.products));
  if (s.user.currentUser?.email) {
    localStorage.setItem(_favKey(s.user.currentUser.email), JSON.stringify(s.favorites));
  }
});

export default store;
  

  /*
createSlice: 상태랑 관련 함수들 한 번에 만들기
reducers: 상태를 바꿔주는 함수들
action.payload: 함수에 보낼 값
configureStore: 만든 상태들을 Redux에 등록하는 역할
  */