import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'
import { FiMapPin, FiCalendar, FiPhone, FiMail, FiUser, FiUsers, FiArrowLeft, FiUserCheck, FiCheckCircle, FiXCircle, FiStar } from 'react-icons/fi'
import RatingModal from '../../components/RatingModal/RatingModal'
import defaultAvatar from '/default-avatar.svg'
import './VacancyDetail.css'

const VacancyDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const [vacancy, setVacancy] = useState(null)
  const [loading, setLoading] = useState(true)
  const [responding, setResponding] = useState(false)
  const [hasResponded, setHasResponded] = useState(false)
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false)

  useEffect(() => {
    loadVacancy()
  }, [id])

  const loadVacancy = async () => {
    try {
      const data = await api.vacancies.getById(id)
      setVacancy(data)
      setHasResponded(data.hasResponded || false)
    } catch (error) {
      console.error('Failed to load vacancy', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResponse = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }

    setResponding(true)
    try {
      const result = await api.vacancies.respond(id)
      setHasResponded(result.responded)
      setVacancy(prev => ({ ...prev, responsesCount: result.responsesCount }))
      alert(result.message)
    } catch (error) {
      console.error('Failed to respond', error)
      alert(error.message || 'Ошибка при отправке отклика')
    } finally {
      setResponding(false)
    }
  }

  const handleRate = async (ratingData) => {
    try {
      await api.users.rate(vacancy.author.id, {
        rating: ratingData.rating,
        comment: ratingData.comment,
        vacancyId: vacancy.id
      })
      alert('Спасибо за оценку!')
      setIsRatingModalOpen(false)
      loadVacancy()
    } catch (error) {
      console.error('Failed to rate', error)
      alert(error.message || 'Ошибка при отправке оценки')
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '—'
    return new Date(dateString).toLocaleDateString('ru-RU')
  }

  const handleGoToAuthorProfile = () => {
    navigate(`/profile/${vacancy.author.id}`)
  }

  if (loading) {
    return (
      <div className="vacancy-detail-page">
        <div className="container">
          <div className="loading">Загрузка...</div>
        </div>
      </div>
    )
  }

  if (!vacancy) {
    return (
      <div className="vacancy-detail-page">
        <div className="container">
          <div className="not-found">
            <h2>Вакансия не найдена</h2>
            <button onClick={() => navigate('/')} className="back-btn">
              <FiArrowLeft /> Вернуться на главную
            </button>
          </div>
        </div>
      </div>
    )
  }

  const isAuthor = user?.id === vacancy.author?.id

  return (
    <div className="vacancy-detail-page">
      <div className="container">
        <button onClick={() => navigate(-1)} className="back-btn">
          <FiArrowLeft /> Назад
        </button>

        <div className="detail-container animate-fade-in">
          <div className="detail-header">
            <div className="author-info">
              <img 
                src={vacancy.author?.avatar || defaultAvatar} 
                alt="author" 
                className="author-avatar"
              />
              <div className="author-details">
                <h1 className="detail-title">{vacancy.title}</h1>
                <button 
                  className="author-profile-link"
                  onClick={handleGoToAuthorProfile}
                >
                  <FiUserCheck /> {vacancy.author?.firstName} {vacancy.author?.lastName}
                </button>
              </div>
            </div>
          </div>

          <div className="detail-info-grid">
            <div className="info-card">
              <h3>Основная информация</h3>
              <div className="info-row">
                <FiCalendar />
                <span>Дата публикации: {formatDate(vacancy.datePublished)}</span>
              </div>
              <div className="info-row">
                <FiCalendar />
                <span>Дата выполнения: {formatDate(vacancy.dateDeadline)}</span>
              </div>
              <div className="info-row">
                <FiMapPin />
                <span>Адрес: {vacancy.address || 'Не указан'}</span>
              </div>
              <div className="info-row">
                <FiUser />
                <span>ФИО: {vacancy.author?.firstName} {vacancy.author?.lastName}</span>
              </div>
              <div className="info-row">
                <FiPhone />
                <span>Связаться: {vacancy.author?.phone}</span>
              </div>
              <div className="info-row">
                <FiMail />
                <span>E-mail: {vacancy.author?.email}</span>
              </div>
            </div>

            <div className="description-card">
              <h3>Описание вакансии</h3>
              <p className="description-text">{vacancy.description}</p>
            </div>
          </div>

          <div className="detail-footer">
            <div className="responses-info">
              <FiUsers />
              <span>Откликнулось: {vacancy.responsesCount} человек</span>
            </div>
            <div className="detail-buttons">
              {!isAuthor && isAuthenticated && (
                <button 
                  className={`response-btn ${hasResponded ? 'active' : ''}`}
                  onClick={handleResponse}
                  disabled={responding}
                >
                  {responding ? (
                    'Отправка...'
                  ) : hasResponded ? (
                    <><FiXCircle /> Отменить отклик</>
                  ) : (
                    <><FiCheckCircle /> Откликнуться</>
                  )}
                </button>
              )}
              {!isAuthenticated && (
                <button 
                  className="response-btn"
                  onClick={() => navigate('/login')}
                >
                  Войдите чтобы откликнуться
                </button>
              )}
              {hasResponded && !isAuthor && (
                <button 
                  className="rate-btn"
                  onClick={() => setIsRatingModalOpen(true)}
                >
                  <FiStar /> Оценить исполнителя
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <RatingModal
        isOpen={isRatingModalOpen}
        onClose={() => setIsRatingModalOpen(false)}
        onSubmit={handleRate}
        userName={`${vacancy.author?.firstName} ${vacancy.author?.lastName}`}
        vacancyTitle={vacancy.title}
      />
    </div>
  )
}

export default VacancyDetail