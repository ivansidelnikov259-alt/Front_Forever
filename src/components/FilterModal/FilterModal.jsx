import React, { useState } from 'react'
import { FiX } from 'react-icons/fi'
import './FilterModal.css'

const FilterModal = ({ onFilter, onClose }) => {
  const [filters, setFilters] = useState({
    priceMin: '',
    priceMax: '',
    priceType: '',
    dateFrom: '',
    dateTo: ''
  })

  const handleChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onFilter(filters)
    onClose()
  }

  const handleReset = () => {
    setFilters({
      priceMin: '',
      priceMax: '',
      priceType: '',
      dateFrom: '',
      dateTo: ''
    })
    onFilter({})
    onClose()
  }

  return (
    <div className="filter-modal">
      <div className="filter-header">
        <h3>Фильтры</h3>
        <button className="close-btn" onClick={onClose}>
          <FiX />
        </button>
      </div>
      
      <form onSubmit={handleSubmit}>
        <div className="filter-group">
          <label>Цена (₽)</label>
          <div className="price-range">
            <input
              type="number"
              name="priceMin"
              placeholder="От"
              value={filters.priceMin}
              onChange={handleChange}
            />
            <span>-</span>
            <input
              type="number"
              name="priceMax"
              placeholder="До"
              value={filters.priceMax}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="filter-group">
          <label>Тип оплаты</label>
          <select name="priceType" value={filters.priceType} onChange={handleChange}>
            <option value="">Любой</option>
            <option value="fixed">Фиксированная</option>
            <option value="hourly">Почасовая</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Дата публикации</label>
          <input
            type="date"
            name="dateFrom"
            value={filters.dateFrom}
            onChange={handleChange}
            placeholder="От"
          />
          <input
            type="date"
            name="dateTo"
            value={filters.dateTo}
            onChange={handleChange}
            placeholder="До"
            style={{ marginTop: '0.5rem' }}
          />
        </div>

        <div className="filter-actions">
          <button type="button" className="reset-btn" onClick={handleReset}>
            Сбросить
          </button>
          <button type="submit" className="apply-btn">
            Применить
          </button>
        </div>
      </form>
    </div>
  )
}

export default FilterModal