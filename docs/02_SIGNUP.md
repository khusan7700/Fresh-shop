# 02_SIGNUP.md — 회원가입 페이지 구현 가이드

**작성일**: 2026-05-15  
**대상 파일**: `src/components/Signup.jsx`  
**사용 기술**: React Hook Form (RHF) v7 + Zod v4 + @hookform/resolvers

---

## 1. 왜 RHF + Zod 인가?

### 현재 방식 (useState 수동 검증)의 문제점

```js
// 현재 Signup.jsx
const [name, setName] = useState('');
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [error, setError] = useState('');

if (!name || !email) { setError('모든 항목을 입력해주세요.'); return; }
if (password.length < 4) { setError('비밀번호는 4자 이상...'); return; }
```

| 문제 | 설명 |
|---|---|
| 상태 변수 4개 | 필드마다 useState 필요, 코드 비대화 |
| 수동 검증 로직 | if문을 직접 작성, 유지보수 어려움 |
| 에러 표시 단순 | 전체 에러 1개, 필드별 에러 불가 |
| 리렌더링 과다 | 타이핑할 때마다 전체 컴포넌트 리렌더링 |

### RHF + Zod 방식의 장점

| 항목 | RHF | Zod |
|---|---|---|
| 역할 | 폼 상태·제출·에러 관리 | 스키마 기반 유효성 검증 |
| 핵심 이점 | 비제어 컴포넌트 → 리렌더링 최소화 | 타입 안전한 검증 규칙 선언 |
| 에러 처리 | `formState.errors`로 필드별 에러 | 검증 실패 시 상세 메시지 자동 생성 |

---

## 2. 설치 확인

`package.json`에 이미 설치되어 있음 — 별도 설치 불필요.

```json
"react-hook-form": "^7.75.0",
"@hookform/resolvers": "^5.2.2",
"zod": "^4.4.3"
```

---

## 3. Zod 스키마 설계

회원가입 폼에 필요한 검증 규칙을 Zod 스키마로 정의한다.

```js
import { z } from 'zod';

const signupSchema = z
  .object({
    name: z
      .string()
      .min(2, '이름은 2자 이상이어야 합니다.')
      .max(20, '이름은 20자 이하여야 합니다.'),

    email: z
      .string()
      .email('올바른 이메일 형식을 입력해주세요.'),

    password: z
      .string()
      .min(4, '비밀번호는 4자 이상이어야 합니다.')
      .max(20, '비밀번호는 20자 이하여야 합니다.'),

    confirmPassword: z
      .string(),
  })
  .refine(
    (data) => data.password === data.confirmPassword,
    {
      message: '비밀번호가 일치하지 않습니다.',
      path: ['confirmPassword'], // 에러를 표시할 필드 지정
    }
  );
```

### 스키마 검증 흐름

```
사용자 입력
    ↓
Zod 스키마 검증 (zodResolver가 자동 호출)
    ↓
실패 → formState.errors에 필드별 에러 메시지 저장
성공 → handleSubmit 콜백 실행 (localStorage 저장 → 이동)
```

---

## 4. React Hook Form 핵심 API

### useForm 훅 설정

```js
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const {
  register,        // 입력 필드 등록
  handleSubmit,    // 폼 제출 핸들러 래핑
  formState: { errors, isSubmitting }, // 에러 상태, 제출 중 여부
  setError,        // 수동 에러 설정 (이메일 중복 등 서버 검증용)
} = useForm({
  resolver: zodResolver(signupSchema), // Zod 스키마 연결
  mode: 'onBlur',  // 포커스 벗어날 때 검증 (또는 'onChange')
});
```

### register — 입력 필드 등록

```jsx
// 기존 방식 (useState)
<input value={name} onChange={(e) => setName(e.target.value)} />

// RHF 방식 (register)
<input {...register('name')} />
// register가 ref, onChange, onBlur, name을 자동으로 주입
```

### handleSubmit — 제출 처리

```js
// 검증 통과 시에만 onSubmit 실행됨
const onSubmit = (data) => {
  // data = { name, email, password, confirmPassword }
  // 여기서 localStorage 저장 처리
};

<form onSubmit={handleSubmit(onSubmit)}>
```

### errors — 필드별 에러 표시

```jsx
<input {...register('email')} className="form-input" />
{errors.email && (
  <span className="field-error">{errors.email.message}</span>
)}
```

---

## 5. 구현 순서

```
1. signupSchema 정의 (파일 상단 또는 별도 파일)
2. useForm 훅 설정 (zodResolver 연결)
3. 각 input에 {...register('필드명')} 적용
4. useState 제거 (name, email, password, confirmPassword, error)
5. handleSubmit(onSubmit) 연결
6. onSubmit 내부에서 localStorage 이메일 중복 체크 → setError 활용
7. 각 필드 아래에 {errors.필드명 && <span>...} 에러 메시지 출력
8. 제출 버튼에 disabled={isSubmitting} 적용
```

---

## 6. 변경 전/후 비교

### 변경 전 (현재 Signup.jsx)

```jsx
// 상태 4개 + 에러 1개
const [name, setName] = useState('');
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [confirmPassword, setConfirmPassword] = useState('');
const [error, setError] = useState('');

// 수동 검증 if문 5개
const handleSignup = (e) => {
  e.preventDefault();
  if (!name || !email ...) { setError('...'); return; }
  if (password.length < 4) { setError('...'); return; }
  ...
};

// 필드별 에러 없음, 전체 에러 1개만
{error && <div className="login-error">{error}</div>}
```

### 변경 후 (RHF + Zod)

```jsx
// 상태 0개 (RHF가 내부 관리)
const { register, handleSubmit, formState: { errors }, setError } = useForm({
  resolver: zodResolver(signupSchema),
});

// 제출 시 검증 자동 처리
const onSubmit = (data) => {
  // 검증 통과 후에만 실행됨
};

// 필드별 에러 메시지
<input {...register('email')} />
{errors.email && <span className="field-error">{errors.email.message}</span>}
```

---

## 7. Mock 데이터 처리 규칙

### 7-1. 핵심 원칙

| 원칙 | 내용 |
|---|---|
| **회원가입 → 저장** | 가입한 사용자 데이터는 `localStorage('users')` 배열에 저장한다 |
| **로그인 → 조회** | 로그인 시 `localStorage('users')`에서 이메일·비밀번호를 조회하여 인증한다 |
| **초기 Mock 계정** | `src/db/users.js`의 `initMockUsers()`가 앱 최초 실행 시 기본 계정을 주입한다 |

### 7-2. localStorage 데이터 구조

```js
// localStorage key: 'users'
// 형식: 사용자 객체 배열
[
  { name: '홍길동', email: 'test@fruit.com', password: '1234' },  // initMockUsers() 기본 계정
  { name: '김과일', email: 'fruit@fruit.com', password: '1234' }, // initMockUsers() 기본 계정
  { name: '새사용자', email: 'new@test.com', password: 'abcd' },  // 회원가입으로 추가된 계정
]

// localStorage key: 'loggedInUser'
// 형식: 현재 로그인된 사용자 (로그인 시 저장, 로그아웃 시 삭제)
{ name: '홍길동', email: 'test@fruit.com' }
```

### 7-3. 회원가입 onSubmit 처리

Zod 스키마는 형식 검증만 담당한다.  
이메일 중복 같은 **비즈니스 로직 검증**은 `setError`로 처리한다.

```js
const onSubmit = (data) => {
  // 1. 기존 사용자 목록 조회
  const users = JSON.parse(localStorage.getItem('users') || '[]');

  // 2. 이메일 중복 체크 → setError로 해당 필드에 에러 표시
  const exists = users.find((u) => u.email === data.email);
  if (exists) {
    setError('email', { message: '이미 사용 중인 이메일입니다.' });
    return;
  }

  // 3. 새 사용자를 배열에 추가 후 localStorage에 저장
  users.push({ name: data.name, email: data.email, password: data.password });
  localStorage.setItem('users', JSON.stringify(users));

  // 4. 가입 완료 후 로그인 페이지로 이동
  alert(`${data.name}님, 회원가입이 완료되었습니다!\n로그인 후 이용해주세요.`);
  navigate('/login');
};
```

### 7-4. 로그인과의 연동 흐름

```
[회원가입]
  사용자 입력 → Zod 검증 → onSubmit
  → localStorage('users') 배열에 push → /login 이동

[로그인 - 기존 Login.jsx]
  사용자 입력 → localStorage('users') 조회
  → 이메일·비밀번호 일치 확인
  → 성공: localStorage('loggedInUser') 저장 + Redux login() dispatch
  → 실패: 에러 메시지 표시

[새로고침 후 로그인 유지]
  store.js 초기화 시 localStorage('loggedInUser') 읽어 isLoggedIn 복원
```

### 7-5. initMockUsers()와의 관계

```js
// src/db/users.js
export function initMockUsers() {
  // 'users' 키가 없을 때만 기본 계정 주입 (회원가입 데이터 덮어쓰기 방지)
  if (!localStorage.getItem('users')) {
    localStorage.setItem('users', JSON.stringify(mockUsers));
  }
}
```

> **주의**: `initMockUsers()`는 `'users'` 키가 없을 때만 실행된다.  
> 회원가입으로 추가된 사용자 데이터는 덮어쓰이지 않는다.

---

## 8. 에러 스타일 클래스

기존 `index.css`에 다음 클래스를 추가해야 한다.

```css
/* 필드별 에러 메시지 */
.field-error {
  display: block;
  font-size: 12px;
  color: #ef4444;       /* red-500 */
  margin-top: 4px;
}

/* 에러 상태의 input 테두리 */
.form-input.error {
  border-color: #ef4444;
}
```

적용 방법:
```jsx
<input
  {...register('email')}
  className={'form-input' + (errors.email ? ' error' : '')}
/>
{errors.email && <span className="field-error">{errors.email.message}</span>}
```

---

## 9. 최종 파일 구조

```
src/components/Signup.jsx
├── import: zod, useForm, zodResolver, useNavigate, Link
├── signupSchema (z.object + .refine)
├── Signup 컴포넌트
│   ├── useForm({ resolver: zodResolver(signupSchema), mode: 'onBlur' })
│   ├── onSubmit (localStorage 중복 체크 + 저장 + navigate)
│   └── JSX: form > 4개 form-group > 각 field-error
└── export default Signup
```

---

## 10. 재사용 가능한 에러 메시지 목록

| 필드 | 규칙 | 메시지 |
|---|---|---|
| name | 필수 | '이름을 입력해주세요.' |
| name | min(2) | '이름은 2자 이상이어야 합니다.' |
| email | 필수 | '이메일을 입력해주세요.' |
| email | email() | '올바른 이메일 형식을 입력해주세요.' |
| email | 중복(onSubmit) | '이미 사용 중인 이메일입니다.' |
| password | min(4) | '비밀번호는 4자 이상이어야 합니다.' |
| confirmPassword | refine | '비밀번호가 일치하지 않습니다.' |
