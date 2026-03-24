import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../../services/api'
import { FiArrowLeft, FiStar } from 'react-icons/fi'
import VacancyCard from '../../components/VacancyCard/VacancyCard'
import defaultAvatar from '/default-avatar.svg'
import './UserProfile.css'

const UserProfile = () => {
  const { userId } = useParams()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [userVacancies, setUserVacancies] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadUserData()
  }, [userId])

  const loadUserData = async () => {
    setLoading(true)
    try {
      // Получаем все вакансии и фильтруем по автору
      const data = await api.vacancies.getAll({ limit: 100 })
      const userVacanciesList = data.vacancies.filter(v => v.author?.id === parseInt(userId))
      setUserVacancies(userVacanciesList)
      
      // Получаем данные пользователя из первой вакансии
      if (userVacanciesList.length > 0) {
        setUser(userVacanciesList[0].author)
      }
    } catch (error) {
      console.error('Failed to load user data', error)
    } finally {
      setLoading(false)
    }
  }

  const calculateAge = (birthDate) => {
    if (!birthDate) return '—'
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age
  }

  if (loading) {
    return (
      <div className="user-profile-page">
        <div className="container">
          <div className="loading">Загрузка...</div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="user-profile-page">
        <div className="container">
          <div className="not-found">
            <h2>Пользователь не найден</h2>
            <button onClick={() => navigate('/')} className="back-btn">
              <FiArrowLeft /> Вернуться на главную
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="user-profile-page">
      <div className="container">
        <button onClick={() => navigate(-1)} className="back-btn">
          <FiArrowLeft /> Назад
        </button>

        <div className="user-profile-container animate-fade-in">
          <div className="user-profile-header">
            <img 
              src={user.avatar || defaultAvatar} 
              alt="avatar" 
              className="user-profile-avatar"
            />
            <div className="user-profile-info">
              <h1 className="user-profile-name">
                {user.lastName} {user.firstName} {user.middleName}
              </h1>
              <div className="user-profile-stats">
                <div className="stat">
                  <span className="stat-label">Возраст:</span>
                  <span className="stat-value">{calculateAge(user.birthDate)} лет</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Выполнено задач:</span>
                  <span className="stat-value">{user.completedTasks || 0}</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Оценка:</span>
                  <span className="stat-value rating">
                    <FiStar /> {user.rating || 0}
                  </span>
                </div>
              </div>
              <div className="user-contact">
                <p><strong>Телефон:</strong> {user.phone}</p>
                <p><strong>Email:</strong> {user.email}</p>
              </div>
            </div>
          </div>

          <div className="user-vacancies">
            <h2>Задания пользователя</h2>
            <div className="vacancies-list">
              {userVacancies.length > 0 ? (
                userVacancies.map(vacancy => (
                  <VacancyCard
                    key={vacancy.id}
                    vacancy={vacancy}
                    isProfilePage={false}
                  />
                ))
              ) : (
                <div className="no-vacancies">
                  <p>У пользователя пока нет заданий</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserProfile