import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { FiSun, FiMoon, FiLogOut } from 'react-icons/fi'
import defaultAvatar from '/default-avatar.svg'
import './Navbar.css'

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth()
  const { isDarkMode, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleAvatarClick = () => {
    if (isAuthenticated) {
      navigate('/profile')
    } else {
      navigate('/login')
    }
  }

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="logo">
          Freelance<span>Market</span>
        </Link>

        <div className="navbar-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Переключить тему">
            {isDarkMode ? <FiSun /> : <FiMoon />}
          </button>
          
          <div className="avatar-wrapper" onClick={handleAvatarClick}>
            <img 
              src={user?.avatar || defaultAvatar} 
              alt="avatar" 
              className="avatar"
            />
          </div>

          {isAuthenticated && (
            <button className="logout-btn" onClick={logout} aria-label="Выйти">
              <FiLogOut />
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar