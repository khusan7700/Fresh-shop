import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const navigate = useNavigate();

  const handleSignup = (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('모든 항목을 빠짐없이 입력해주세요.');
      return;
    }
    if (password.length < 4) {
      setError('비밀번호는 4자 이상으로 설정해주세요.');
      return;
    }
    if (password !== confirmPassword) {
      setError('비밀번호가 서로 맞지 않아요. 다시 확인해주세요.');
      return;
    }

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find((u) => u.email === email)) {
      setError('이미 가입된 이메일이에요. 다른 이메일을 사용하거나 로그인해주세요.');
      return;
    }

    users.push({ name, email, password });
    localStorage.setItem('users', JSON.stringify(users));
    setSuccess(true);
    setTimeout(() => navigate('/login'), 2000);
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-header">
          <div className="login-logo">🍎</div>
          <h2 className="login-title">회원가입</h2>
          <p className="login-subtitle">과일농장 회원이 되어보세요</p>
        </div>

        {success && (
          <div className="login-success" role="status">
            회원가입이 완료되었어요! 로그인 페이지로 이동합니다...
          </div>
        )}
        {!success && error && <div className="login-error" role="alert">{error}</div>}

        <form onSubmit={handleSignup} className="login-form">
          <div className="form-group">
            <label className="form-label">이름</label>
            <input
              type="text"
              className="form-input"
              placeholder="이름을 입력하세요"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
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
              placeholder="비밀번호 (4자 이상)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">비밀번호 확인</label>
            <input
              type="password"
              className="form-input"
              placeholder="비밀번호를 다시 입력하세요"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="login-btn">회원가입</button>
        </form>

        <p className="login-footer" style={{ marginTop: '24px' }}>
          이미 계정이 있으신가요?{' '}
          <Link to="/login" className="login-link">로그인</Link>
        </p>

      </div>
    </div>
  );
}

export default Signup;
