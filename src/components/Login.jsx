import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, setFavorites } from '../store';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoggedIn } = useSelector((state) => state.user);

  // 이미 로그인 상태면 홈으로 리다이렉트
  if (isLoggedIn) return <Navigate to="/" />;

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.');
      return;
    }

    // Mock 인증: localStorage 회원 목록 조회
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const foundUser = users.find(
      (u) => u.email === email && u.password === password
    );

    if (foundUser) {
      const userData = { name: foundUser.name, email: foundUser.email, role: foundUser.role || null };
      localStorage.setItem('loggedInUser', JSON.stringify(userData));
      dispatch(login(userData));
      const userFavs = JSON.parse(localStorage.getItem(`favorites_${userData.email}`) || '[]');
      dispatch(setFavorites(userFavs));
      navigate('/');
    } else {
      setError('이메일 또는 비밀번호가 올바르지 않습니다.');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-header">
          <div className="login-logo">🍎</div>
          <h2 className="login-title">로그인</h2>
          <p className="login-subtitle">과일농장에 오신 걸 환영합니다</p>
        </div>

        {error && <div className="login-error" role="alert">{error}</div>}

        <form onSubmit={handleLogin} className="login-form">
          <div className="form-group">
            <label className="form-label">이메일</label>
            <input
              type="email"
              className="form-input"
              placeholder="이메일을 입력하세요"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">비밀번호</label>
            <input
              type="password"
              className="form-input"
              placeholder="비밀번호를 입력하세요"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="login-btn">
            로그인
          </button>
        </form>

        <div className="login-divider">
          <span>또는</span>
        </div>

        <div className="social-buttons">
          <button className="social-btn social-google">Google로 계속하기</button>
          <button className="social-btn social-kakao">카카오로 계속하기</button>
        </div>

        <p className="login-footer">
          계정이 없으신가요?{' '}
          <Link to="/signup" className="login-link">회원가입</Link>
        </p>

      </div>
    </div>
  );
}

export default Login;
