const API_URL = 'http://localhost:5000/api'

const getToken = () => localStorage.getItem('token')

const request = async (endpoint, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  }

  const token = getToken()
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка запроса')
  }

  return data
}

export const api = {
  auth: {
    register: (userData) => request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    }),
    login: (email, password) => request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
    getMe: () => request('/auth/me'),
    updateProfile: (data) => request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(data)
    })
  },
  vacancies: {
    getAll: (params = {}) => {
      const query = new URLSearchParams(params).toString()
      return request(`/vacancies${query ? `?${query}` : ''}`)
    },
    getById: (id) => request(`/vacancies/${id}`),
    create: (data) => request('/vacancies', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    update: (id, data) => request(`/vacancies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
    delete: (id) => request(`/vacancies/${id}`, {
      method: 'DELETE'
    }),
    respond: (id) => request(`/vacancies/${id}/respond`, {
      method: 'POST'
    }),
    toggleFavorite: (id) => request(`/vacancies/${id}/favorite`, {
      method: 'POST'
    }),
    togglePin: (id) => request(`/vacancies/${id}/pin`, {
      method: 'POST'
    }),
    getResponded: () => request('/vacancies/responded/my')
  },
  users: {
    getById: (id) => request(`/users/${id}`),
    rate: (userId, data) => request(`/users/${userId}/rate`, {
      method: 'POST',
      body: JSON.stringify(data)
    }),
    getRatings: (userId) => request(`/users/${userId}/ratings`)
  }
}