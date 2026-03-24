import React, { useState, useEffect } from 'react'
import SearchBar from '../../components/SearchBar/SearchBar'
import VacancyCard from '../../components/VacancyCard/VacancyCard'
import Pagination from '../../components/Pagination/Pagination'
import { api } from '../../services/api'
import './Home.css'

const Home = () => {
  const [vacancies, setVacancies] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({})
  const [loading, setLoading] = useState(true)

  const loadVacancies = async () => {
    setLoading(true)
    try {
      const params = {
        page: currentPage,
        limit: 20,
        search: searchTerm,
        ...filters
      }
      const data = await api.vacancies.getAll(params)
      setVacancies(data.vacancies)
      setTotalPages(data.totalPages)
    } catch (error) {
      console.error('Failed to load vacancies', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadVacancies()
  }, [currentPage, searchTerm, filters])

  const handleSearch = (term) => {
    setSearchTerm(term)
    setCurrentPage(1)
  }

  const handleFilter = (newFilters) => {
    setFilters(newFilters)
    setCurrentPage(1)
  }

  const handleFavorite = async (vacancyId) => {
    try {
      await api.vacancies.toggleFavorite(vacancyId)
      loadVacancies()
    } catch (error) {
      console.error('Failed to toggle favorite', error)
    }
  }

  const handleDelete = async (vacancyId) => {
    if (window.confirm('Вы уверены, что хотите удалить эту вакансию?')) {
      try {
        await api.vacancies.delete(vacancyId)
        loadVacancies()
        alert('Вакансия удалена')
      } catch (error) {
        console.error('Failed to delete vacancy', error)
        alert('Ошибка при удалении вакансии')
      }
    }
  }

  const handleHide = (vacancyId) => {
    // Просто скрываем из локального состояния
    setVacancies(prev => prev.filter(v => v.id !== vacancyId))
  }

  return (
    <div className="home">
      <div className="container">
        <div className="search-wrapper">
          <SearchBar onSearch={handleSearch} onFilter={handleFilter} />
        </div>
        
        <div className="vacancies-list">
          {loading ? (
            <div className="loading">Загрузка...</div>
          ) : vacancies.length > 0 ? (
            vacancies.map(vacancy => (
              <VacancyCard
                key={vacancy.id}
                vacancy={vacancy}
                isProfilePage={false}
                onFavorite={handleFavorite}
                onDelete={handleDelete}
                onHide={handleHide}
              />
            ))
          ) : (
            <div className="no-results">
              <p>Ничего не найдено</p>
            </div>
          )}
        </div>
        
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  )
}

export default Home