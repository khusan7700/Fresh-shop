import { useNavigate } from "react-router-dom";

const Footer = () => {
  const navigate = useNavigate();

  return (
    <footer className="footer-full">

      {/* ── 데스크톱 ── */}
      <div className="footer-inner footer-desktop">
        <div className="footer-brand">
          <div className="footer-logo" onClick={() => navigate('/')}>🍎 과일농장</div>
          <p className="footer-brand-desc">
            전국 300여 농가와 직계약,<br />수확 당일 신선하게 배송합니다.
          </p>
          <div className="footer-socials">
            <span className="footer-social-btn">📘</span>
            <span className="footer-social-btn">📸</span>
            <span className="footer-social-btn">🐦</span>
            <span className="footer-social-btn">▶️</span>
          </div>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-links-title">쇼핑</h4>
          <ul className="footer-links">
            <li onClick={() => navigate('/')}>전체 상품</li>
            <li onClick={() => navigate('/')}>과일</li>
            <li onClick={() => navigate('/')}>채소</li>
            <li onClick={() => navigate('/cart')}>장바구니</li>
          </ul>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-links-title">고객지원</h4>
          <ul className="footer-links">
            <li onClick={() => navigate('/board')}>1:1 문의</li>
            <li onClick={() => navigate('/board')}>자주 묻는 질문</li>
            <li onClick={() => navigate('/about/location')}>오시는 길</li>
            <li onClick={() => navigate('/about')}>회사소개</li>
          </ul>
        </div>

        <div className="footer-links-group">
          <h4 className="footer-links-title">고객센터</h4>
          <p className="footer-contact-num">1588-1234</p>
          <p className="footer-contact-hours">평일 09:00 – 18:00<br />토 10:00 – 15:00</p>
          <p className="footer-contact-email">hello@fruitfarm.kr</p>
        </div>
      </div>

      {/* ── 모바일 (초경량) ── */}
      <div className="footer-mobile">
        <div className="footer-m-top">
          <span className="footer-m-logo" onClick={() => navigate('/')}>🍎 과일농장</span>
          <span className="footer-m-tel">📞 1588-1234</span>
        </div>
        <div className="footer-m-links">
          <span onClick={() => navigate('/')}>홈</span>
          <span onClick={() => navigate('/about')}>회사소개</span>
          <span onClick={() => navigate('/board')}>문의</span>
          <span onClick={() => navigate('/cart')}>장바구니</span>
        </div>
      </div>

      {/* 카피 (공통) */}
      <div className="footer-bottom">
        <span>© 2025 과일농장, Inc. All Rights Reserved.</span>
        <div className="footer-bottom-links">
          <span>이용약관</span>
          <span>개인정보처리방침</span>
          <span>사업자정보</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
