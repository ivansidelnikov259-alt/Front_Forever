import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { FiMail, FiLock, FiUser, FiPhone, FiCalendar, FiEye, FiEyeOff } from 'react-icons/fi'
import './Register.css'

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    middleName: '',
    birthDate: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const validateForm = () => {
    if (!formData.firstName.trim()) {
      setError('Введите имя')
      return false
    }
    if (!formData.lastName.trim()) {
      setError('Введите фамилию')
      return false
    }
    if (!formData.birthDate) {
      setError('Введите дату рождения')
      return false
    }
    if (!formData.phone.trim()) {
      setError('Введите номер телефона')
      return false
    }
    if (!formData.email.trim()) {
      setError('Введите email')
      return false
    }
    if (!formData.password) {
      setError('Введите пароль')
      return false
    }
    if (!formData.confirmPassword) {
      setError('Подтвердите пароль')
      return false
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Пароли не совпадают')
      return false
    }
    if (formData.password.length < 6) {
      setError('Пароль должен содержать минимум 6 символов')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!validateForm()) {
      return
    }
    
    try {
      await register(formData)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Ошибка регистрации')
    }
  }

  return (
    <div className="register-page">
      <div className="register-container animate-scale-up">
        <h1 className="register-title">Создать аккаунт</h1>
        
        <form onSubmit={handleSubmit} className="register-form">
          <div className="form-row">
            <div className="input-group">
              <FiUser className="input-icon" />
              <input
                type="text"
                name="firstName"
                placeholder="Имя *"
                value={formData.firstName}
                onChange={handleChange}
                className="register-input"
              />
            </div>
            
            <div className="input-group">
              <FiUser className="input-icon" />
              <input
                type="text"
                name="lastName"
                placeholder="Фамилия *"
                value={formData.lastName}
                onChange={handleChange}
                className="register-input"
              />
            </div>
          </div>
          
          <div className="input-group">
            <FiUser className="input-icon" />
            <input
              type="text"
              name="middleName"
              placeholder="Отчество"
              value={formData.middleName}
              onChange={handleChange}
              className="register-input"
            />
          </div>
          
          <div className="form-row">
            <div className="input-group">
              <FiCalendar className="input-icon" />
              <input
                type="date"
                name="birthDate"
                placeholder="Дата рождения *"
                value={formData.birthDate}
                onChange={handleChange}
                className="register-input"
              />
            </div>
            
            <div className="input-group">
              <FiPhone className="input-icon" />
              <input
                type="tel"
                name="phone"
                placeholder="Номер телефона *"
                value={formData.phone}
                onChange={handleChange}
                className="register-input"
              />
            </div>
          </div>
          
          <div className="input-group">
            <FiMail className="input-icon" />
            <input
              type="email"
              name="email"
              placeholder="Email *"
              value={formData.email}
              onChange={handleChange}
              className="register-input"
            />
          </div>
          
          <div className="input-group">
            <FiLock className="input-icon" />
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Пароль *"
              value={formData.password}
              onChange={handleChange}
              className="register-input"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          
          <div className="input-group">
            <FiLock className="input-icon" />
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Подтверждение пароля *"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="register-input"
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              {showConfirmPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          
          {error && <div className="error-message">{error}</div>}
          
          <div className="button-group">
            <button type="submit" className="register-btn">
              Зарегистрироваться
            </button>
            <Link to="/login" className="login-link">
              Войти
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Register