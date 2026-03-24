const express = require('express')
const cors = require('cors')
const dotenv = require('dotenv')
const jwt = require('jsonwebtoken')

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// JWT Secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

// Простая база данных в памяти
global.users = []
global.vacancies = []
global.nextUserId = 1
global.nextVacancyId = 1

// Функция для хеширования пароля (простая для демо, в продакшене используй bcrypt)
const hashPassword = (password) => {
  return `hashed_${password}`
}

// Функция для проверки пароля
const verifyPassword = (password, hashedPassword) => {
  return `hashed_${password}` === hashedPassword
}

// Генерация токена
const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
}

// Middleware для проверки токена
const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) {
    return res.status(401).json({ message: 'Доступ запрещен. Нет токена.' })
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.userId = decoded.userId
    next()
  } catch (error) {
    return res.status(401).json({ message: 'Неверный токен' })
  }
}

// Инициализация тестовых данных
const initData = () => {
  // Тестовый пользователь
  const testUser = {
    id: global.nextUserId++,
    email: 'test@test.com',
    password: hashPassword('123456'),
    firstName: 'Иван',
    lastName: 'Тестов',
    middleName: 'Петрович',
    birthDate: '1990-01-01',
    phone: '+7 (999) 123-45-67',
    avatar: null,
    rating: 4.8,
    completedTasks: 47,
    role: 'user',
    ratings: []
  }
  global.users.push(testUser)

  // Тестовый админ
  const adminUser = {
    id: global.nextUserId++,
    email: 'admin@test.com',
    password: hashPassword('admin123'),
    firstName: 'Админ',
    lastName: 'Админов',
    middleName: 'Админович',
    birthDate: '1985-01-01',
    phone: '+7 (999) 000-00-00',
    avatar: null,
    rating: 5.0,
    completedTasks: 150,
    role: 'admin',
    ratings: []
  }
  global.users.push(adminUser)

  // Тестовые вакансии
  const testVacancies = [
    {
      id: global.nextVacancyId++,
      title: 'Уборка снега на участке',
      description: 'Необходимо убрать снег с территории частного дома площадью 200 кв.м. Снег выпал обильный, нужна срочная уборка. Инструмент предоставляется.',
      shortDescription: 'Уборка снега на участке 200 кв.м. Срочно!',
      price: 5000,
      priceType: 'fixed',
      author: {
        id: testUser.id,
        firstName: testUser.firstName,
        lastName: testUser.lastName,
        avatar: testUser.avatar,
        phone: testUser.phone,
        email: testUser.email
      },
      address: 'г. Москва, ул. Ленина, 15',
      datePublished: new Date('2024-01-15').toISOString(),
      dateDeadline: new Date('2024-01-20').toISOString(),
      responsesCount: 12,
      isFavorite: false,
      isPinned: false,
      favoritedBy: [],
      respondedBy: []
    },
    {
      id: global.nextVacancyId++,
      title: 'Ремонт компьютера на дому',
      description: 'Требуется специалист по ремонту ПК. Компьютер не включается, вероятно проблема с блоком питания или материнской платой. Выезд на дом.',
      shortDescription: 'Диагностика и ремонт ПК на дому',
      price: 1500,
      priceType: 'hourly',
      author: {
        id: testUser.id,
        firstName: testUser.firstName,
        lastName: testUser.lastName,
        avatar: testUser.avatar,
        phone: testUser.phone,
        email: testUser.email
      },
      address: 'г. Санкт-Петербург, пр. Невский, 45',
      datePublished: new Date('2024-01-16').toISOString(),
      dateDeadline: new Date('2024-01-22').toISOString(),
      responsesCount: 8,
      isFavorite: false,
      isPinned: false,
      favoritedBy: [],
      respondedBy: []
    },
    {
      id: global.nextVacancyId++,
      title: 'Помощь в переезде',
      description: 'Нужны руки для погрузки и разгрузки мебели при переезде. Переезд в пределах города. Наличие своего транспорта приветствуется.',
      shortDescription: 'Грузчики для переезда, срочно!',
      price: 3000,
      priceType: 'fixed',
      author: {
        id: adminUser.id,
        firstName: adminUser.firstName,
        lastName: adminUser.lastName,
        avatar: adminUser.avatar,
        phone: adminUser.phone,
        email: adminUser.email
      },
      address: 'г. Казань, ул. Баумана, 10',
      datePublished: new Date('2024-01-14').toISOString(),
      dateDeadline: new Date('2024-01-18').toISOString(),
      responsesCount: 23,
      isFavorite: false,
      isPinned: false,
      favoritedBy: [],
      respondedBy: []
    }
  ]
  global.vacancies.push(...testVacancies)
}

initData()

// ==================== АУТЕНТИФИКАЦИЯ ====================

// Регистрация
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName, middleName, birthDate, phone } = req.body

    const existingUser = global.users.find(u => u.email === email)
    if (existingUser) {
      return res.status(400).json({ message: 'Пользователь с таким email уже существует' })
    }

    const newUser = {
      id: global.nextUserId++,
      email,
      password: hashPassword(password),
      firstName,
      lastName,
      middleName,
      birthDate,
      phone,
      avatar: null,
      rating: 0,
      completedTasks: 0,
      role: 'user',
      ratings: []
    }

    global.users.push(newUser)
    const token = generateToken(newUser.id)
    const { password: _, ...userWithoutPassword } = newUser

    res.status(201).json({ message: 'Регистрация успешна', token, user: userWithoutPassword })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при регистрации' })
  }
})

// Вход
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = global.users.find(u => u.email === email)

    if (!user || !verifyPassword(password, user.password)) {
      return res.status(401).json({ message: 'Неверный email или пароль' })
    }

    const token = generateToken(user.id)
    const { password: _, ...userWithoutPassword } = user

    res.json({ message: 'Вход выполнен успешно', token, user: userWithoutPassword })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при входе' })
  }
})

// Получение текущего пользователя
app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const user = global.users.find(u => u.id === req.userId)
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }
    const { password, ...userWithoutPassword } = user
    res.json(userWithoutPassword)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при получении пользователя' })
  }
})

// Обновление профиля
app.put('/api/auth/profile', auth, async (req, res) => {
  try {
    const userIndex = global.users.findIndex(u => u.id === req.userId)
    if (userIndex === -1) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }

    const allowedUpdates = ['firstName', 'lastName', 'middleName', 'avatar']
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        global.users[userIndex][field] = req.body[field]
      }
    })

    const { password, ...userWithoutPassword } = global.users[userIndex]
    res.json(userWithoutPassword)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при обновлении профиля' })
  }
})

// ==================== ВАКАНСИИ ====================

// Получение всех вакансий
app.get('/api/vacancies', (req, res) => {
  try {
    const { page = 1, limit = 20, search, priceMin, priceMax, priceType } = req.query
    const token = req.headers.authorization?.split(' ')[1]
    let currentUserId = null

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET)
        currentUserId = decoded.userId
      } catch (e) { }
    }

    let filteredVacancies = [...global.vacancies]

    if (search) {
      filteredVacancies = filteredVacancies.filter(v =>
        v.title.toLowerCase().includes(search.toLowerCase()) ||
        v.description.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (priceMin) {
      filteredVacancies = filteredVacancies.filter(v => v.price >= Number(priceMin))
    }
    if (priceMax) {
      filteredVacancies = filteredVacancies.filter(v => v.price <= Number(priceMax))
    }
    if (priceType) {
      filteredVacancies = filteredVacancies.filter(v => v.priceType === priceType)
    }

    filteredVacancies = filteredVacancies.map(v => ({
      ...v,
      isFavorite: currentUserId ? (v.favoritedBy || []).includes(currentUserId) : false,
      hasResponded: currentUserId ? (v.respondedBy || []).includes(currentUserId) : false
    }))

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
})

// Получение вакансии по ID
app.get('/api/vacancies/:id', (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    let currentUserId = null

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET)
        currentUserId = decoded.userId
      } catch (e) { }
    }

    const vacancy = global.vacancies.find(v => v.id === parseInt(req.params.id))

    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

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
})

// Создание вакансии
app.post('/api/vacancies', auth, (req, res) => {
  try {
    const user = global.users.find(u => u.id === req.userId)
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
})

// Обновление вакансии
app.put('/api/vacancies/:id', auth, (req, res) => {
  try {
    const vacancyIndex = global.vacancies.findIndex(v => v.id === parseInt(req.params.id))

    if (vacancyIndex === -1) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    if (global.vacancies[vacancyIndex].author.id !== req.userId) {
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
})

// Удаление вакансии
app.delete('/api/vacancies/:id', auth, (req, res) => {
  try {
    const vacancyIndex = global.vacancies.findIndex(v => v.id === parseInt(req.params.id))

    if (vacancyIndex === -1) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    const vacancy = global.vacancies[vacancyIndex]
    const user = global.users.find(u => u.id === req.userId)

    if (vacancy.author.id !== req.userId && user?.role !== 'admin') {
      return res.status(403).json({ message: 'Нет прав для удаления' })
    }

    global.vacancies.splice(vacancyIndex, 1)
    res.json({ message: 'Вакансия удалена' })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при удалении вакансии' })
  }
})

// Отклик на вакансию
app.post('/api/vacancies/:id/respond', auth, (req, res) => {
  try {
    const vacancy = global.vacancies.find(v => v.id === parseInt(req.params.id))

    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    if (vacancy.author.id === req.userId) {
      return res.status(400).json({ message: 'Нельзя откликаться на свою вакансию' })
    }

    if (!vacancy.respondedBy) {
      vacancy.respondedBy = []
    }

    const userIndex = vacancy.respondedBy.indexOf(req.userId)

    if (userIndex === -1) {
      vacancy.respondedBy.push(req.userId)
      vacancy.responsesCount = vacancy.respondedBy.length
      res.json({ message: 'Отклик отправлен', responded: true, responsesCount: vacancy.responsesCount })
    } else {
      vacancy.respondedBy.splice(userIndex, 1)
      vacancy.responsesCount = vacancy.respondedBy.length
      res.json({ message: 'Отклик отменен', responded: false, responsesCount: vacancy.responsesCount })
    }
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при отправке отклика' })
  }
})

// Получение откликнутых вакансий
app.get('/api/vacancies/responded/my', auth, (req, res) => {
  try {
    const respondedVacancies = global.vacancies.filter(v =>
      v.respondedBy && v.respondedBy.includes(req.userId)
    ).map(v => ({
      ...v,
      hasResponded: true,
      isFavorite: (v.favoritedBy || []).includes(req.userId)
    }))

    res.json({ vacancies: respondedVacancies })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при получении откликов' })
  }
})

// Переключение избранного
app.post('/api/vacancies/:id/favorite', auth, (req, res) => {
  try {
    const vacancy = global.vacancies.find(v => v.id === parseInt(req.params.id))

    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    if (!vacancy.favoritedBy) {
      vacancy.favoritedBy = []
    }

    const userIndex = vacancy.favoritedBy.indexOf(req.userId)

    if (userIndex === -1) {
      vacancy.favoritedBy.push(req.userId)
      vacancy.isFavorite = true
    } else {
      vacancy.favoritedBy.splice(userIndex, 1)
      vacancy.isFavorite = false
    }

    res.json({ message: userIndex === -1 ? 'Добавлено в избранное' : 'Удалено из избранного', isFavorite: vacancy.isFavorite })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при обновлении избранного' })
  }
})

// Закрепление вакансии
app.post('/api/vacancies/:id/pin', auth, (req, res) => {
  try {
    const vacancy = global.vacancies.find(v => v.id === parseInt(req.params.id))

    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    if (vacancy.author.id !== req.userId) {
      return res.status(403).json({ message: 'Можно закреплять только свои вакансии' })
    }

    vacancy.isPinned = !vacancy.isPinned
    res.json({ message: 'Закрепление обновлено', isPinned: vacancy.isPinned })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при обновлении закрепления' })
  }
})

// ==================== ПОЛЬЗОВАТЕЛИ ====================

// Получение пользователя по ID
app.get('/api/users/:id', (req, res) => {
  try {
    const user = global.users.find(u => u.id === parseInt(req.params.id))

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }

    const { password, ...userWithoutPassword } = user
    res.json(userWithoutPassword)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при получении пользователя' })
  }
})

// Оценка пользователя
app.post('/api/users/:id/rate', auth, (req, res) => {
  try {
    const userId = parseInt(req.params.id)
    const { rating, comment, vacancyId } = req.body

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Оценка должна быть от 1 до 5' })
    }

    const user = global.users.find(u => u.id === userId)
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }

    const vacancy = global.vacancies.find(v => v.id === vacancyId)
    if (!vacancy) {
      return res.status(404).json({ message: 'Вакансия не найдена' })
    }

    if (!vacancy.respondedBy || !vacancy.respondedBy.includes(req.userId)) {
      return res.status(403).json({ message: 'Вы можете оценивать только тех, на чьи задания откликались' })
    }

    if (!user.ratings) {
      user.ratings = []
    }

    const existingRating = user.ratings.find(r => r.vacancyId === vacancyId && r.fromUserId === req.userId)
    if (existingRating) {
      return res.status(400).json({ message: 'Вы уже оценили этого пользователя' })
    }

    user.ratings.push({
      fromUserId: req.userId,
      vacancyId,
      rating,
      comment: comment || '',
      date: new Date().toISOString()
    })

    const totalRating = user.ratings.reduce((sum, r) => sum + r.rating, 0)
    user.rating = totalRating / user.ratings.length
    user.completedTasks = user.ratings.length

    res.json({ message: 'Оценка добавлена', rating: user.rating, completedTasks: user.completedTasks })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при добавлении оценки' })
  }
})

// Получение оценок пользователя
app.get('/api/users/:id/ratings', (req, res) => {
  try {
    const user = global.users.find(u => u.id === parseInt(req.params.id))

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }

    const ratings = (user.ratings || []).map(r => ({
      ...r,
      fromUser: global.users.find(u => u.id === r.fromUserId)
    }))

    res.json({
      ratings,
      averageRating: user.rating || 0,
      totalRatings: (user.ratings || []).length
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при получении оценок' })
  }
})

// Обработка ошибок
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Что-то пошло не так!' })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`)
  console.log(`📝 Test user: test@test.com / 123456`)
  console.log(`👑 Admin: admin@test.com / admin123`)
})