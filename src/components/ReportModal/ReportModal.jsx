import React, { useState } from 'react'
import { FiX, FiFlag } from 'react-icons/fi'
import './ReportModal.css'

const ReportModal = ({ isOpen, onClose, onSubmit, vacancyTitle }) => {
  const [reportReason, setReportReason] = useState('')
  const [reportDetails, setReportDetails] = useState('')
  const [error, setError] = useState('')

  const reasons = [
    'Спам или реклама',
    'Мошенничество',
    'Нецензурная лексика',
    'Оскорбления',
    'Нарушение правил',
    'Другое'
  ]

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!reportReason) {
      setError('Выберите причину жалобы')
      return
    }
    onSubmit({
      reason: reportReason,
      details: reportDetails,
      vacancyTitle,
      timestamp: new Date().toISOString()
    })
    setReportReason('')
    setReportDetails('')
    setError('')
  }

  if (!isOpen) return null

  return (
    <div className="report-overlay" onClick={onClose}>
      <div className="report-container animate-scale-up" onClick={(e) => e.stopPropagation()}>
        <div className="report-header">
          <div className="header-icon">
            <FiFlag />
          </div>
          <h3>Пожаловаться на задание</h3>
          <button className="report-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="report-form">
          <div className="form-group">
            <label>Задание: <strong>{vacancyTitle}</strong></label>
          </div>

          <div className="form-group">
            <label>Причина жалобы *</label>
            <div className="radio-group">
              {reasons.map(reason => (
                <label key={reason} className="radio-label">
                  <input
                    type="radio"
                    name="reason"
                    value={reason}
                    checked={reportReason === reason}
                    onChange={(e) => setReportReason(e.target.value)}
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
            {error && <span className="error-message">{error}</span>}
          </div>

          <div className="form-group">
            <label>Подробности (необязательно)</label>
            <textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Опишите подробнее, на что вы жалуетесь..."
              rows="4"
            />
          </div>

          <div className="report-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="submit-btn">
              Отправить жалобу
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ReportModal