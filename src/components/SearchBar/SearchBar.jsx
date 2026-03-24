import React, { useState } from 'react'
import { FiSearch, FiFilter } from 'react-icons/fi'
import FilterModal from '../FilterModal/FilterModal'
import './SearchBar.css'

const SearchBar = ({ onSearch, onFilter }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const handleSearch = (e) => {
    e.preventDefault()
    onSearch(searchTerm)
  }

  return (
    <div className="search-bar-container">
      <form className="search-bar" onSubmit={handleSearch}>
        <FiSearch className="search-icon" />
        <input
          type="text"
          placeholder="Поиск вакансий..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <button 
          type="button" 
          className={`filter-btn ${isFilterOpen ? 'active' : ''}`}
          onClick={() => setIsFilterOpen(!isFilterOpen)}
        >
          <FiFilter />
          <span>Фильтры</span>
        </button>
      </form>
      
      {isFilterOpen && (
        <div className="filter-dropdown animate-slide-down">
          <FilterModal onFilter={onFilter} onClose={() => setIsFilterOpen(false)} />
        </div>
      )}
    </div>
  )
}

export default SearchBar