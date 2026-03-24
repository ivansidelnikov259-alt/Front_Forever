import React from 'react'
import { FiFlag, FiEyeOff, FiTrash2, FiEdit, FiLock } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import './CardMenu.css'

const CardMenu = ({ vacancy, isProfilePage, onClose, onDelete, onEdit, onReport, onHide }) => {
  const { user, isAdmin } = useAuth()
  const isAuthor = user?.id === vacancy.author?.id

  const handleAction = (action) => {
    if (action === 'delete' && onDelete) {
      onDelete(vacancy.id)
    }
    if (action === 'edit' && onEdit) {
      onEdit(vacancy)
    }
    if (action === 'report' && onReport) {
      onReport()
    }
    if (action === 'hide' && onHide) {
      onHide()
    }
    if (action === 'block') {
      alert('Функция блокировки будет доступна в следующей версии')
    }
    onClose()
  }

  return (
    <div className="card-menu">
      {!isProfilePage && (
        <button className="menu-item" onClick={() => handleAction('report')}>
          <FiFlag /> Пожаловаться
        </button>
      )}
      
      {!isProfilePage && (
        <button className="menu-item" onClick={() => handleAction('hide')}>
          <FiEyeOff /> Скрыть
        </button>
      )}
      
      {isAuthor && isProfilePage && (
        <button className="menu-item" onClick={() => handleAction('edit')}>
          <FiEdit /> Редактировать
        </button>
      )}
      
      {(isAuthor || isAdmin) && (
        <button className="menu-item delete" onClick={() => handleAction('delete')}>
          <FiTrash2 /> Удалить
        </button>
      )}
      
      {isAdmin && !isAuthor && (
        <button className="menu-item" onClick={() => handleAction('block')}>
          <FiLock /> Заблокировать пользователя
        </button>
      )}
    </div>
  )
}

export default CardMenu