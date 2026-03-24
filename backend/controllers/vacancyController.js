const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

// Получение всех вакансий с фильтрацией
exports.getVacancies = (req, res) => {
  try {
    const { page = 1, limit = 20, search, priceMin, priceMax, priceType } = req.query
    const token = req.headers.authorization?.split(' ')[1]
    let currentUserId = null
    
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET)
        currentUserId = decoded.userId
      } catch (e) {
        // Токен невалидный, игнорируем
      }
    }
    
    let filteredVacancies = [...global.vacancies]

    // Поиск
    if (search) {
      filteredVacancies = filteredVacancies.filter(v =>
        v.title.toLowerCase().includes(search.toLowerCase()) ||
        v.description.toLowerCase().includes(search.toLowerCase())
      )
    }

    // Фильтры по цене
    if (priceMin) {
      filteredVacancies = filteredVacancies.filter(v => v.price >= Number(priceMin))
    }
    if (priceMax) {
      filteredVacancies = filteredVacancies.filter(v => v.price <= Number(priceMax))
    }
    if (priceType) {
      filteredVacancies = filteredVacancies.filter(v => v.priceType === priceType)
    }

    // Добавляем информацию об избранном и откликах для текущего пользователя
    filteredVacancies = filteredVacancies.map(v => ({
      ...v,
      isFavorite: currentUserId ? (v.favoritedBy || []).includes(currentUserId) : false,
      hasResponded: currentUserId ? (v.respondedBy || []).includes(currentUserId) : false
    }))

    // Пагинация
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + Number(limit)
    const paginatedVacancies = filteredVacancies.slice(startIndex, endIndex)

    res.json({
      vacancies: paginatedVacancies,
      total: filteredVacancies.length,
      page: Number(page),
      totalPages: Math.ceil(filteredVacancies.length / limit)
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при получении вакансий' })
  }
}

// Получение вакансии по ID
exports.getVacancyById = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    let currentUserId = null
    
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET)
        currentUserId = decoded.userId
      } catch (e) {}
    }
    
    const vacancy = global.vacancies.find(v => v.id === parseInt(req.params.id))
    
    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    // Добавляем информацию для текущего пользователя
    const enrichedVacancy = {
      ...vacancy,
      isFavorite: currentUserId ? (vacancy.favoritedBy || []).includes(currentUserId) : false,
      hasResponded: currentUserId ? (vacancy.respondedBy || []).includes(currentUserId) : false
    }

    res.json(enrichedVacancy)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при получении вакансии' })
  }
}

// Создание вакансии
exports.createVacancy = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)
    const user = global.users.find(u => u.id === decoded.userId)

    if (!user) {
      return res.status(401).json({ message: 'Пользователь не найден' })
    }

    const newVacancy = {
      id: global.nextVacancyId++,
      ...req.body,
      author: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        phone: user.phone,
        email: user.email
      },
      datePublished: new Date().toISOString(),
      responsesCount: 0,
      isFavorite: false,
      isPinned: false,
      favoritedBy: [],
      respondedBy: []
    }

    global.vacancies.push(newVacancy)
    res.status(201).json(newVacancy)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при создании вакансии' })
  }
}

// Обновление вакансии
exports.updateVacancy = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)
    const vacancyIndex = global.vacancies.findIndex(v => v.id === parseInt(req.params.id))

    if (vacancyIndex === -1) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    if (global.vacancies[vacancyIndex].author.id !== decoded.userId) {
      return res.status(403).json({ message: 'Нет прав для редактирования' })
    }

    const allowedUpdates = ['title', 'description', 'shortDescription', 'price', 'priceType', 'address', 'dateDeadline']
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        global.vacancies[vacancyIndex][field] = req.body[field]
      }
    })

    res.json(global.vacancies[vacancyIndex])
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при обновлении вакансии' })
  }
}

// Удаление вакансии
exports.deleteVacancy = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)
    const vacancyIndex = global.vacancies.findIndex(v => v.id === parseInt(req.params.id))

    if (vacancyIndex === -1) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    const vacancy = global.vacancies[vacancyIndex]
    const user = global.users.find(u => u.id === decoded.userId)

    if (vacancy.author.id !== decoded.userId && user?.role !== 'admin') {
      return res.status(403).json({ message: 'Нет прав для удаления' })
    }

    global.vacancies.splice(vacancyIndex, 1)
    res.json({ message: 'Вакансия удалена' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при удалении вакансии' })
  }
}

// Отклик на вакансию (с возможностью отмены)
exports.respondToVacancy = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)
    const vacancy = global.vacancies.find(v => v.id === parseInt(req.params.id))
    
    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    // Нельзя откликаться на свою вакансию
    if (vacancy.author.id === decoded.userId) {
      return res.status(400).json({ message: 'Нельзя откликаться на свою вакансию' })
    }

    // Инициализируем массив откликнувшихся, если его нет
    if (!vacancy.respondedBy) {
      vacancy.respondedBy = []
    }

    const userIndex = vacancy.respondedBy.indexOf(decoded.userId)
    
    if (userIndex === -1) {
      // Добавляем отклик
      vacancy.respondedBy.push(decoded.userId)
      vacancy.responsesCount = vacancy.respondedBy.length
      res.json({ 
        message: 'Отклик отправлен', 
        responded: true,
        responsesCount: vacancy.responsesCount 
      })
    } else {
      // Отменяем отклик
      vacancy.respondedBy.splice(userIndex, 1)
      vacancy.responsesCount = vacancy.respondedBy.length
      res.json({ 
        message: 'Отклик отменен', 
        responded: false,
        responsesCount: vacancy.responsesCount 
      })
    }
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при отправке отклика' })
  }
}

// Получение вакансий, на которые пользователь откликнулся
exports.getRespondedVacancies = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)
    
    const respondedVacancies = global.vacancies.filter(v => 
      v.respondedBy && v.respondedBy.includes(decoded.userId)
    ).map(v => ({
      ...v,
      hasResponded: true,
      isFavorite: (v.favoritedBy || []).includes(decoded.userId)
    }))
    
    res.json({ vacancies: respondedVacancies })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при получении откликов' })
  }
}

// Переключение избранного
exports.toggleFavorite = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)
    const vacancy = global.vacancies.find(v => v.id === parseInt(req.params.id))
    
    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    // Инициализируем массив избранных пользователей, если его нет
    if (!vacancy.favoritedBy) {
      vacancy.favoritedBy = []
    }

    const userIndex = vacancy.favoritedBy.indexOf(decoded.userId)
    
    if (userIndex === -1) {
      // Добавляем в избранное
      vacancy.favoritedBy.push(decoded.userId)
      vacancy.isFavorite = true
    } else {
      // Удаляем из избранного
      vacancy.favoritedBy.splice(userIndex, 1)
      vacancy.isFavorite = false
    }
    
    res.json({ 
      message: userIndex === -1 ? 'Добавлено в избранное' : 'Удалено из избранного', 
      isFavorite: vacancy.isFavorite 
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при обновлении избранного' })
  }
}

// Закрепление вакансии
exports.togglePin = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)
    const vacancy = global.vacancies.find(v => v.id === parseInt(req.params.id))
    
    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    if (vacancy.author.id !== decoded.userId) {
      return res.status(403).json({ message: 'Можно закреплять только свои вакансии' })
    }

    vacancy.isPinned = !vacancy.isPinned
    res.json({ message: 'Закрепление обновлено', isPinned: vacancy.isPinned })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при обновлении закрепления' })
  }
}