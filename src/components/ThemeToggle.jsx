import { IoSunnyOutline, IoMoonOutline } from 'react-icons/io5';

const ThemeToggle = ({ theme, onToggle }) => (
  <button
    className="theme-toggle-btn"
    onClick={onToggle}
    aria-label={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
    title={theme === 'dark' ? '라이트 모드' : '다크 모드'}
  >
    {theme === 'dark'
      ? <IoSunnyOutline size={19} />
      : <IoMoonOutline size={18} />
    }
  </button>
);

export default ThemeToggle;
