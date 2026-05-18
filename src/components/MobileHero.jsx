import { useNavigate } from 'react-router-dom';

const FRUITS = [
  { emoji: '🍎', style: { top: '8%',  left: '6%',  animationDelay: '0s',    animationDuration: '6s',  fontSize: '42px' } },
  { emoji: '🍊', style: { top: '5%',  right: '10%', animationDelay: '0.8s', animationDuration: '7s',  fontSize: '36px' } },
  { emoji: '🍋', style: { top: '30%', left: '3%',  animationDelay: '1.5s', animationDuration: '8s',  fontSize: '30px' } },
  { emoji: '🍇', style: { top: '20%', right: '5%', animationDelay: '0.3s', animationDuration: '5.5s',fontSize: '38px' } },
  { emoji: '🍓', style: { bottom: '22%', left: '8%', animationDelay: '1s',  animationDuration: '7.5s',fontSize: '34px' } },
  { emoji: '🍑', style: { bottom: '28%', right: '7%', animationDelay: '2s', animationDuration: '6.5s',fontSize: '32px' } },
  { emoji: '🥝', style: { top: '55%', left: '2%',  animationDelay: '0.5s', animationDuration: '9s',  fontSize: '28px' } },
  { emoji: '🍒', style: { top: '12%', left: '42%', animationDelay: '1.8s', animationDuration: '6s',  fontSize: '26px' } },
  { emoji: '🍉', style: { bottom: '12%', right: '3%', animationDelay: '2.5s',animationDuration: '8s', fontSize: '44px' } },
  { emoji: '🫐', style: { bottom: '8%', left: '20%', animationDelay: '1.2s',animationDuration: '7s', fontSize: '30px' } },
];

const STATS = [
  { icon: '🌱', value: '19+', label: '신선 과일' },
  { icon: '🚚', value: '당일', label: '수확 배송' },
  { icon: '⭐', value: '4.9', label: '평균 평점' },
];

const MobileHero = () => {
  const navigate = useNavigate();

  return (
    <div className="mobile-hero">
      {/* 떠다니는 과일들 */}
      {FRUITS.map((f, i) => (
        <span key={i} className="mobile-hero-fruit" style={f.style}>
          {f.emoji}
        </span>
      ))}

      {/* 중앙 콘텐츠 */}
      <div className="mobile-hero-content">
        <div className="mobile-hero-badge">🌿 산지직송 신선과일</div>
        <h1 className="mobile-hero-title">
          매일 아침<br />
          <span className="mobile-hero-highlight">신선하게</span><br />
          배달됩니다
        </h1>
        <p className="mobile-hero-sub">농부가 직접 수확한 제철 과일을<br />당신의 식탁에 바로 届けます</p>

        <button
          className="mobile-hero-cta"
          onClick={() => document.querySelector('.category-tabs')?.scrollIntoView({ behavior: 'smooth' })}
        >
          지금 쇼핑하기 →
        </button>

        {/* 통계 */}
        <div className="mobile-hero-stats">
          {STATS.map((s, i) => (
            <div key={i} className="mobile-hero-stat">
              <span className="mobile-hero-stat-icon">{s.icon}</span>
              <span className="mobile-hero-stat-value">{s.value}</span>
              <span className="mobile-hero-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 물결 하단 */}
      <div className="mobile-hero-wave">
        <svg viewBox="0 0 375 48" preserveAspectRatio="none">
          <path d="M0,24 C94,48 281,0 375,24 L375,48 L0,48 Z" fill="var(--bg-page)" />
        </svg>
      </div>
    </div>
  );
};

export default MobileHero;
