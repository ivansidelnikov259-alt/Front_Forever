import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../services/api'
import { FiEdit2, FiPlus, FiStar, FiHeart, FiCheckCircle } from 'react-icons/fi'
import VacancyCard from '../../components/VacancyCard/VacancyCard'
import VacancyModal from '../../components/VacancyModal/VacancyModal'
import AvatarEditor from '../../components/AvatarEditor/AvatarEditor'
import defaultAvatar from '/default-avatar.svg'
import './Profile.css'

const Profile = () => {
  const { user, updateProfile } = useAuth()
  const [isEditing, setIsEditing] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isAvatarEditorOpen, setIsAvatarEditorOpen] = useState(false)
  const [editingVacancy, setEditingVacancy] = useState(null)
  const [userVacancies, setUserVacancies] = useState([])
  const [favoriteVacancies, setFavoriteVacancies] = useState([])
  const [respondedVacancies, setRespondedVacancies] = useState([])
  const [loading, setLoading] = useState(true)
  const [editForm, setEditForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    middleName: user?.middleName || '',
    avatar: user?.avatar || ''
  })

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await api.vacancies.getAll({ limit: 100 })
      
      const myVacancies = data.vacancies.filter(v => v.author?.id === user?.id)
      setUserVacancies(myVacancies)
      
      const favorites = data.vacancies.filter(v => v.isFavorite && v.author?.id !== user?.id)
      setFavoriteVacancies(favorites)
      
      const responded = data.vacancies.filter(v => 
        v.hasResponded && v.author?.id !== user?.id
      )
      setRespondedVacancies(responded)
    } catch (error) {
      console.error('Failed to load data', error)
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

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    try {
      await updateProfile(editForm)
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to update profile', error)
      alert('Ошибка при обновлении профиля')
    }
  }

  const handleAvatarSave = async (newAvatar) => {
    try {
      await updateProfile({ ...editForm, avatar: newAvatar })
      setEditForm(prev => ({ ...prev, avatar: newAvatar }))
      alert('Аватарка успешно обновлена!')
    } catch (error) {
      console.error('Failed to update avatar', error)
      alert('Ошибка при обновлении аватарки')
    }
  }

  const handleCreateVacancy = async (vacancyData) => {
    try {
      const newVacancy = await api.vacancies.create(vacancyData)
      setUserVacancies(prev => [newVacancy, ...prev])
      setIsModalOpen(false)
      alert('Вакансия успешно создана!')
    } catch (error) {
      console.error('Failed to create vacancy', error)
      alert('Ошибка при создании вакансии')
    }
  }

  const handleEditVacancy = (vacancy) => {
    setEditingVacancy(vacancy)
    setIsModalOpen(true)
  }

  const handleUpdateVacancy = async (vacancyData) => {
    try {
      const updatedVacancy = await api.vacancies.update(editingVacancy.id, vacancyData)
      setUserVacancies(prev => prev.map(v => 
        v.id === updatedVacancy.id ? updatedVacancy : v
      ))
      setIsModalOpen(false)
      setEditingVacancy(null)
      alert('Вакансия успешно обновлена!')
    } catch (error) {
      console.error('Failed to update vacancy', error)
      alert('Ошибка при обновлении вакансии')
    }
  }

  const handleDeleteVacancy = async (vacancyId) => {
    if (window.confirm('Вы уверены, что хотите удалить эту вакансию?')) {
      try {
        await api.vacancies.delete(vacancyId)
        setUserVacancies(prev => prev.filter(v => v.id !== vacancyId))
        setFavoriteVacancies(prev => prev.filter(v => v.id !== vacancyId))
        setRespondedVacancies(prev => prev.filter(v => v.id !== vacancyId))
        alert('Вакансия удалена')
      } catch (error) {
        console.error('Failed to delete vacancy', error)
        alert('Ошибка при удалении вакансии')
      }
    }
  }

  const handleToggleFavorite = async (vacancyId) => {
    try {
      await api.vacancies.toggleFavorite(vacancyId)
      await loadData()
    } catch (error) {
      console.error('Failed to toggle favorite', error)
      alert('Ошибка при обновлении избранного')
    }
  }

  const handleTogglePin = async (vacancyId) => {
    try {
      const result = await api.vacancies.togglePin(vacancyId)
      setUserVacancies(prev => prev.map(v => 
        v.id === vacancyId ? { ...v, isPinned: result.isPinned } : v
      ))
    } catch (error) {
      console.error('Failed to toggle pin', error)
      alert('Ошибка при закреплении вакансии')
    }
  }

  const openCreateModal = () => {
    setEditingVacancy(null)
    setIsModalOpen(true)
  }

  const sortedUserVacancies = [...userVacancies].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1
    return 0
  })

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-header animate-fade-in">
          <div className="profile-avatar-section">
            <img 
              src={editForm.avatar || defaultAvatar} 
              alt="avatar" 
              className="profile-avatar"
            />
            <button className="edit-avatar-btn" onClick={() => setIsAvatarEditorOpen(true)}>
              <FiEdit2 />
            </button>
          </div>
          
          <div className="profile-info">
            {!isEditing ? (
              <>
                <h1 className="profile-name">
                  {user?.lastName} {user?.firstName} {user?.middleName}
                </h1>
                <div className="profile-stats">
                  <div className="stat">
                    <span className="stat-label">Возраст:</span>
                    <span className="stat-value">{calculateAge(user?.birthDate)} лет</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Выполнено задач:</span>
                    <span className="stat-value">{user?.completedTasks || 0}</span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Оценка:</span>
                    <span className="stat-value rating">
                      <FiStar /> {user?.rating || 0}
                    </span>
                  </div>
                </div>
                <button className="edit-profile-btn" onClick={() => setIsEditing(true)}>
                  <FiEdit2 /> Редактировать профиль
                </button>
              </>
            ) : (
              <form onSubmit={handleEditSubmit} className="edit-form">
                <input
                  type="text"
                  placeholder="Имя"
                  value={editForm.firstName}
                  onChange={(e) => setEditForm({...editForm, firstName: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Фамилия"
                  value={editForm.lastName}
                  onChange={(e) => setEditForm({...editForm, lastName: e.target.value})}
                  required
                />
                <input
                  type="text"
                  placeholder="Отчество"
                  value={editForm.middleName}
                  onChange={(e) => setEditForm({...editForm, middleName: e.target.value})}
                />
                <div className="edit-actions">
                  <button type="submit" className="save-btn">Сохранить</button>
                  <button type="button" className="cancel-btn" onClick={() => setIsEditing(false)}>Отмена</button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="profile-vacancies">
          <div className="vacancies-header">
            <h2>Мои задания</h2>
            <button className="create-vacancy-btn" onClick={openCreateModal}>
              <FiPlus /> Создать задание
            </button>
          </div>
          
          <div className="vacancies-list">
            {loading ? (
              <div className="loading">Загрузка...</div>
            ) : sortedUserVacancies.length > 0 ? (
              sortedUserVacancies.map(vacancy => (
                <VacancyCard
                  key={vacancy.id}
                  vacancy={vacancy}
                  isProfilePage={true}
                  onDelete={handleDeleteVacancy}
                  onEdit={handleEditVacancy}
                  onFavorite={handleToggleFavorite}
                  onPin={handleTogglePin}
                />
              ))
            ) : (
              <div className="no-vacancies">
                <p>У вас пока нет заданий</p>
                <button onClick={openCreateModal} className="create-first-btn">
                  Создать первое задание
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="responded-vacancies">
          <div className="vacancies-header">
            <h2>
              <FiCheckCircle /> Откликнутые задания
            </h2>
          </div>
          
          <div className="vacancies-list">
            {loading ? (
              <div className="loading">Загрузка...</div>
            ) : respondedVacancies.length > 0 ? (
              respondedVacancies.map(vacancy => (
                <VacancyCard
                  key={vacancy.id}
                  vacancy={vacancy}
                  isProfilePage={false}
                  onFavorite={handleToggleFavorite}
                />
              ))
            ) : (
              <div className="no-vacancies">
                <p>Вы еще не откликались на задания</p>
                <p className="hint">Зайдите в карточку задания и нажмите "Откликнуться"</p>
              </div>
            )}
          </div>
        </div>

        <div className="favorite-vacancies">
          <div className="vacancies-header">
            <h2>
              <FiHeart /> Избранные задания
            </h2>
          </div>
          
          <div className="vacancies-list">
            {loading ? (
              <div className="loading">Загрузка...</div>
            ) : favoriteVacancies.length > 0 ? (
              favoriteVacancies.map(vacancy => (
                <VacancyCard
                  key={vacancy.id}
                  vacancy={vacancy}
                  isProfilePage={false}
                  onFavorite={handleToggleFavorite}
                />
              ))
            ) : (
              <div className="no-vacancies">
                <p>У вас пока нет избранных заданий</p>
                <p className="hint">Нажмите на звездочку на карточке задания, чтобы добавить его в избранное</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <VacancyModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setEditingVacancy(null)
        }}
        onSubmit={editingVacancy ? handleUpdateVacancy : handleCreateVacancy}
        vacancy={editingVacancy}
        isEditing={!!editingVacancy}
      />

      <AvatarEditor
        isOpen={isAvatarEditorOpen}
        onClose={() => setIsAvatarEditorOpen(false)}
        onSave={handleAvatarSave}
        currentAvatar={editForm.avatar}
      />
    </div>
  )
}

export default Profile