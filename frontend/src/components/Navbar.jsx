import React, { useContext } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ThemeContext } from '../context/ThemeContext';
import { 
  FiSun, FiMoon, FiUser, FiLogOut, FiSettings, FiGrid, 
  FiFileText, FiUsers, FiActivity, FiMessageCircle, FiBell,
  FiLogIn, FiUserPlus 
} from 'react-icons/fi';
import logo from '../assets/logo.png';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const NavItem = ({ to, icon, label }) => (
    <NavLink to={to} className={({ isActive }) => isActive ? "nav-item active" : "nav-item"}>
      {icon} <span>{label}</span>
    </NavLink>
  );

  const MobileBottomItem = ({ to, icon, label }) => (
    <NavLink to={to} className={({ isActive }) => isActive ? "mobile-bottom-item active" : "mobile-bottom-item"}>
      {icon} <span>{label}</span>
    </NavLink>
  );

  return (
    <>
      <aside className="sidebar">
        <div className="nav-brand">
          <Link to="/"><img src={logo} alt="Logo" className="logo-img" /></Link>
        </div>
        <div className="nav-links">
          {user ? (
            <>
              <NavItem to="/clubs" icon={<FiGrid size={20} />} label="Клубтар" />
              {user?.role === 'ADMIN' && <NavItem to="/admin/dashboard" icon={<FiActivity size={20} />} label="Панель" />}
              
              {(user?.role === 'ADMIN' || user?.role === 'LEADER') && (
                <NavItem to="/manage" icon={<FiSettings size={20} />} label="Басқару" />
              )}

              {user?.role !== 'ADMIN' && (
                <>
                  <NavItem to="/chat" icon={<FiMessageCircle size={20} />} label="Чат" />
                  <NavItem to="/announcements" icon={<FiBell size={20} />} label="Хабарландыру" />
                  <NavItem to="/applications" icon={<FiFileText size={20} />} label="Өтініштерім" />
                  <NavItem to="/profile" icon={<FiUser size={20} />} label="Профиль" />
                </>
              )}
              
              {user?.role === 'ADMIN' && <NavItem to="/admin/users" icon={<FiUsers size={20} />} label="Пайдаланушылар" />}
              
              <div className="spacer"></div>
              <button onClick={toggleTheme} className="nav-item full-width">
                {isDark ? <><FiSun size={20} /> Ашық</> : <><FiMoon size={20} /> Қараңғы</>}
              </button>
              <button onClick={handleLogout} className="nav-item full-width danger-text">
                <FiLogOut size={20} /> <span>Шығу</span>
              </button>
            </>
          ) : (
            <>
              <NavItem to="/login" icon={<FiLogIn size={20} />} label="Кіру" />
              <NavItem to="/register" icon={<FiUserPlus size={20} />} label="Тіркелу" />
              <div className="spacer"></div>
              <button onClick={toggleTheme} className="nav-item full-width">
                {isDark ? <><FiSun size={20} /> Ашық</> : <><FiMoon size={20} /> Қараңғы</>}
              </button>
            </>
          )}
        </div>
      </aside>

      <header className="mobile-top-header">
        <Link to="/" className="mobile-logo">
          <img src={logo} alt="Logo" />
        </Link>
        <div className="mobile-header-actions">
          {user && user?.role !== 'ADMIN' && (
            <>
              <Link to="/announcements" className="icon-btn"><FiBell size={22} /></Link>
              <Link to="/applications" className="icon-btn"><FiFileText size={22} /></Link>
            </>
          )}
          <button onClick={toggleTheme} className="icon-btn">
            {isDark ? <FiSun size={22} /> : <FiMoon size={22} />}
          </button>
          {user && (
            <button onClick={handleLogout} className="icon-btn danger-text">
              <FiLogOut size={22} />
            </button>
          )}
        </div>
      </header>

      <nav className="mobile-bottom-bar">
        {user ? (
          <>
            <MobileBottomItem to="/clubs" icon={<FiGrid size={22} />} label="Клубтар" />
            
            {user?.role === 'ADMIN' && (
              <>
                <MobileBottomItem to="/admin/dashboard" icon={<FiActivity size={22} />} label="Панель" />
                <MobileBottomItem to="/manage" icon={<FiSettings size={22} />} label="Басқару" />
                <MobileBottomItem to="/admin/users" icon={<FiUsers size={22} />} label="Тізім" />
              </>
            )}

            {user?.role === 'LEADER' && (
              <>
                <MobileBottomItem to="/manage" icon={<FiSettings size={22} />} label="Басқару" />
                <MobileBottomItem to="/chat" icon={<FiMessageCircle size={22} />} label="Чат" />
                <MobileBottomItem to="/profile" icon={<FiUser size={22} />} label="Профиль" />
              </>
            )}

            {user?.role === 'USER' && (
              <>
                <MobileBottomItem to="/chat" icon={<FiMessageCircle size={22} />} label="Чат" />
                <MobileBottomItem to="/profile" icon={<FiUser size={22} />} label="Профиль" />
              </>
            )}
          </>
        ) : (
          <>
            <MobileBottomItem to="/login" icon={<FiLogIn size={22} />} label="Кіру" />
            <MobileBottomItem to="/register" icon={<FiUserPlus size={22} />} label="Тіркелу" />
          </>
        )}
      </nav>
    </>
  );
};

export default Navbar;