import React, { useState, useEffect } from 'react'
import { FiX, FiDollarSign, FiCalendar, FiMapPin, FiType, FiAlignLeft } from 'react-icons/fi'
import './VacancyModal.css'

const VacancyModal = ({ isOpen, onClose, onSubmit, vacancy = null, isEditing = false }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    shortDescription: '',
    price: '',
    priceType: 'fixed',
    address: '',
    dateDeadline: ''
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (vacancy && isEditing) {
      setFormData({
        title: vacancy.title || '',
        description: vacancy.description || '',
        shortDescription: vacancy.shortDescription || '',
        price: vacancy.price || '',
        priceType: vacancy.priceType || 'fixed',
        address: vacancy.address || '',
        dateDeadline: vacancy.dateDeadline ? vacancy.dateDeadline.split('T')[0] : ''
      })
    } else {
      // Устанавливаем дату по умолчанию (через 7 дней)
      const defaultDate = new Date()
      defaultDate.setDate(defaultDate.getDate() + 7)
      setFormData({
        title: '',
        description: '',
        shortDescription: '',
        price: '',
        priceType: 'fixed',
        address: '',
        dateDeadline: defaultDate.toISOString().split('T')[0]
      })
    }
  }, [vacancy, isEditing, isOpen])

  const validate = () => {
    const newErrors = {}
    if (!formData.title.trim()) newErrors.title = 'Название обязательно'
    if (!formData.description.trim()) newErrors.description = 'Описание обязательно'
    if (!formData.shortDescription.trim()) newErrors.shortDescription = 'Краткое описание обязательно'
    if (!formData.price) newErrors.price = 'Укажите цену'
    if (formData.price <= 0) newErrors.price = 'Цена должна быть больше 0'
    if (!formData.address.trim()) newErrors.address = 'Адрес обязателен'
    if (!formData.dateDeadline) newErrors.dateDeadline = 'Укажите дату выполнения'
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (validate()) {
      onSubmit({
        ...formData,
        price: parseFloat(formData.price)
      })
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Очищаем ошибку для этого поля
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container animate-scale-up" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{isEditing ? 'Редактировать задание' : 'Создать новое задание'}</h2>
          <button className="modal-close" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>
              <FiType className="form-icon" />
              Название вакансии *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Например: Уборка снега"
              className={errors.title ? 'error' : ''}
            />
            {errors.title && <span className="error-message">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label>
              <FiAlignLeft className="form-icon" />
              Краткое описание (до 100 символов) *
            </label>
            <input
              type="text"
              name="shortDescription"
              value={formData.shortDescription}
              onChange={handleChange}
              placeholder="Кратко о задании"
              maxLength={100}
              className={errors.shortDescription ? 'error' : ''}
            />
            <small>{formData.shortDescription.length}/100</small>
            {errors.shortDescription && <span className="error-message">{errors.shortDescription}</span>}
          </div>

          <div className="form-group">
            <label>
              <FiAlignLeft className="form-icon" />
              Полное описание *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Подробно опишите, что нужно сделать, требования, условия..."
              rows="5"
              className={errors.description ? 'error' : ''}
            />
            {errors.description && <span className="error-message">{errors.description}</span>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                <FiDollarSign className="form-icon" />
                Цена *
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="Сумма"
                step="100"
                min="0"
                className={errors.price ? 'error' : ''}
              />
              {errors.price && <span className="error-message">{errors.price}</span>}
            </div>

            <div className="form-group">
              <label>Тип оплаты</label>
              <select name="priceType" value={formData.priceType} onChange={handleChange}>
                <option value="fixed">Фиксированная оплата</option>
                <option value="hourly">Почасовая оплата</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                <FiMapPin className="form-icon" />
                Адрес *
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Город, улица, дом"
                className={errors.address ? 'error' : ''}
              />
              {errors.address && <span className="error-message">{errors.address}</span>}
            </div>

            <div className="form-group">
              <label>
                <FiCalendar className="form-icon" />
                Дата выполнения *
              </label>
              <input
                type="date"
                name="dateDeadline"
                value={formData.dateDeadline}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className={errors.dateDeadline ? 'error' : ''}
              />
              {errors.dateDeadline && <span className="error-message">{errors.dateDeadline}</span>}
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="cancel-btn" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="submit-btn">
              {isEditing ? 'Сохранить изменения' : 'Создать вакансию'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default VacancyModal