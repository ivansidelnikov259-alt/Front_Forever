import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FiHeart, FiMoreVertical, FiStar, FiEdit2 } from 'react-icons/fi'
import defaultAvatar from '/default-avatar.svg'
import CardMenu from '../CardMenu/CardMenu'
import ReportModal from '../ReportModal/ReportModal'
import './VacancyCard.css'

const VacancyCard = ({ 
  vacancy, 
  isProfilePage = false, 
  onFavorite, 
  onDelete, 
  onEdit, 
  onPin, 
  onHide
}) => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [isFavorite, setIsFavorite] = useState(vacancy.isFavorite || false)
  const [isPinned, setIsPinned] = useState(vacancy.isPinned || false)
  const [isHidden, setIsHidden] = useState(false)
  const menuRef = useRef(null)

  const isAuthor = user?.id === vacancy.author?.id

  // Закрытие меню при клике вне
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    if (isMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isMenuOpen])

  const formatPrice = (price, type) => {
    if (type === 'fixed') {
      return `${price.toLocaleString()} ₽ за проект`
    }
    return `${price.toLocaleString()} ₽/час`
  }

  const truncateText = (text, maxLength = 100) => {
    if (!text) return ''
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  const handleCardClick = (e) => {
    if (e.target.closest('.card-menu-btn') || 
        e.target.closest('.favorite-btn') ||
        e.target.closest('.edit-btn') ||
        e.target.closest('.pin-btn') ||
        e.target.closest('.menu-item') ||
        e.target.closest('.card-menu')) {
      return
    }
    navigate(`/vacancy/${vacancy.id}`)
  }

  const handleFavoriteClick = async (e) => {
    e.stopPropagation()
    if (!user) {
      navigate('/login')
      return
    }
    const newFavoriteState = !isFavorite
    setIsFavorite(newFavoriteState)
    if (onFavorite) {
      await onFavorite(vacancy.id)
    }
  }

  const handlePinClick = async (e) => {
    e.stopPropagation()
    const newPinState = !isPinned
    setIsPinned(newPinState)
    if (onPin) {
      await onPin(vacancy.id)
    }
  }

  const handleHideClick = () => {
    setIsHidden(true)
    if (onHide) {
      onHide(vacancy.id)
    }
    setIsMenuOpen(false)
  }

  const handleReport = (reportData) => {
    console.log('Жалоба отправлена:', reportData)
    alert('Жалоба отправлена администратору')
    setIsReportModalOpen(false)
  }

  const handleMenuToggle = (e) => {
    e.stopPropagation()
    setIsMenuOpen(!isMenuOpen)
  }

  if (isHidden) return null

  return (
    <>
      <div className="vacancy-card" onClick={handleCardClick}>
        <div className="card-left">
          <img 
            src={vacancy.author?.avatar || defaultAvatar} 
            alt="avatar" 
            className="card-avatar"
          />
        </div>

        <div className="card-content">
          <div className="card-header">
            <h3 className="card-title">{vacancy.title}</h3>
            <div className="card-menu-wrapper" ref={menuRef}>
              {isProfilePage && (
                <>
                  <button 
                    className={`pin-btn ${isPinned ? 'active' : ''}`}
                    onClick={handlePinClick}
                    title={isPinned ? 'Открепить' : 'Закрепить'}
                  >
                    <FiStar />
                  </button>
                  <button 
                    className="edit-btn"
                    onClick={(e) => {
                      e.stopPropagation()
                      if (onEdit) onEdit(vacancy)
                    }}
                    title="Редактировать"
                  >
                    <FiEdit2 />
                  </button>
                </>
              )}
              <button 
                className="card-menu-btn"
                onClick={handleMenuToggle}
                title="Меню"
              >
                <FiMoreVertical />
              </button>
              {isMenuOpen && (
                <div className="card-menu-dropdown" onClick={(e) => e.stopPropagation()}>
                  <CardMenu 
                    vacancy={vacancy}
                    isProfilePage={isProfilePage}
                    onClose={() => setIsMenuOpen(false)}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    onReport={() => {
                      setIsMenuOpen(false)
                      setIsReportModalOpen(true)
                    }}
                    onHide={handleHideClick}
                  />
                </div>
              )}
            </div>
          </div>
          
          <p className="card-description">
            {truncateText(vacancy.description || vacancy.shortDescription)}
          </p>
          
          <div className="card-footer">
            <span className="card-price">
              {formatPrice(vacancy.price, vacancy.priceType)}
            </span>
            <span className="card-responses">
              Откликнулось: {vacancy.responsesCount || 0}
            </span>
          </div>
        </div>

        <div className="card-actions">
          <button 
            className={`favorite-btn ${isFavorite ? 'active' : ''}`}
            onClick={handleFavoriteClick}
            title={isFavorite ? 'Удалить из избранного' : 'Добавить в избранное'}
          >
            <FiHeart />
          </button>
        </div>
      </div>

      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmit={handleReport}
        vacancyTitle={vacancy.title}
      />
    </>
  )
}

export default VacancyCard