import React, { useState } from 'react'
import { FiX, FiStar } from 'react-icons/fi'
import './RatingModal.css'

const RatingModal = ({ isOpen, onClose, onSubmit, userName, vacancyTitle }) => {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (rating === 0) {
      setError('Пожалуйста, выберите оценку')
      return
    }
    onSubmit({ rating, comment })
    setRating(0)
    setComment('')
    setError('')
  }

  if (!isOpen) return null

  return (
    <div className="rating-overlay" onClick={onClose}>
      <div className="rating-container animate-scale-up" onClick={(e) => e.stopPropagation()}>
        <div className="rating-header">
          <h3>Оценить исполнителя</h3>
          <button className="rating-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="rating-form">
          <div className="rating-user-info">
            <p>Пользователь: <strong>{userName}</strong></p>
            <p>Задание: <strong>{vacancyTitle}</strong></p>
          </div>

          <div className="rating-stars">
            <p>Ваша оценка:</p>
            <div className="stars-container">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn ${(hoverRating || rating) >= star ? 'active' : ''}`}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                >
                  <FiStar />
                </button>
              ))}
            </div>
            <span className="rating-text">
              {rating === 1 && 'Ужасно'}
              {rating === 2 && 'Плохо'}
              {rating === 3 && 'Нормально'}
              {rating === 4 && 'Хорошо'}
              {rating === 5 && 'Отлично!'}
            </span>
          </div>

          <div className="rating-comment">
            <label>Комментарий (необязательно):</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Напишите, как прошла работа..."
              rows="4"
            />
          </div>

          {error && <div className="rating-error">{error}</div>}

          <div className="rating-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="submit-btn">
              Отправить оценку
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default RatingModal