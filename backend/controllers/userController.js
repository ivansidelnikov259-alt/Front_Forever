const jwt = require('jsonwebtoken')
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

// Получение профиля пользователя по ID
exports.getUserById = (req, res) => {
  try {
    const userId = parseInt(req.params.id)
    const user = global.users.find(u => u.id === userId)
    
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }
    
    const { password, ...userWithoutPassword } = user
    res.json(userWithoutPassword)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при получении пользователя' })
  }
}

// Оценка пользователя (только для исполнителей)
exports.rateUser = (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    const decoded = jwt.verify(token, JWT_SECRET)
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
    
    // Проверяем, что пользователь откликался на эту вакансию
    if (!vacancy.respondedBy || !vacancy.respondedBy.includes(decoded.userId)) {
      return res.status(403).json({ message: 'Вы можете оценивать только тех, на чьи задания откликались' })
    }
    
    // Инициализируем массив оценок
    if (!user.ratings) {
      user.ratings = []
    }
    
    // Проверяем, не оценивали ли уже
    const existingRating = user.ratings.find(r => r.vacancyId === vacancyId && r.fromUserId === decoded.userId)
    if (existingRating) {
      return res.status(400).json({ message: 'Вы уже оценили этого пользователя' })
    }
    
    // Добавляем оценку
    user.ratings.push({
      fromUserId: decoded.userId,
      vacancyId,
      rating,
      comment: comment || '',
      date: new Date().toISOString()
    })
    
    // Пересчитываем средний рейтинг
    const totalRating = user.ratings.reduce((sum, r) => sum + r.rating, 0)
    user.rating = totalRating / user.ratings.length
    user.completedTasks = user.ratings.length
    
    res.json({ 
      message: 'Оценка добавлена', 
      rating: user.rating,
      completedTasks: user.completedTasks
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при добавлении оценки' })
  }
}

// Получение всех оценок пользователя
exports.getUserRatings = (req, res) => {
  try {
    const userId = parseInt(req.params.id)
    const user = global.users.find(u => u.id === userId)
    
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
}