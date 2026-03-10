import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'
import CrownLogo from './CrownLogo.jsx'

export default function Header() {
  const { user, logout, freeAnalysesLeft } = useApp()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="header">
      <NavLink to="/" className="header-logo">
        <CrownLogo size={32} />
        <span className="header-logo-text">PickMaster</span>
      </NavLink>

      <nav className="header-nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          Draft
        </NavLink>
        <NavLink
          to="/premium"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          Premium
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
        >
          Paramètres
        </NavLink>
      </nav>

      <div className="header-user">
        {!user?.isPremium && (
          <div className="analyses-counter">
            Analyses : <span>{freeAnalysesLeft}</span>/5
          </div>
        )}
        <span className="username">{user?.username}</span>
        {user?.isPremium
          ? <span className="badge-premium">Premium</span>
          : <span className="badge-free">Free</span>
        }
        <button className="logout-btn" onClick={handleLogout}>
          Déconnexion
        </button>
      </div>
    </header>
  )
}
