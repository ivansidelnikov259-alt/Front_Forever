const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
}

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10)
  return await bcrypt.hash(password, salt)
}

exports.register = async (req, res) => {
  try {
    const { email, password, firstName, lastName, middleName, birthDate, phone } = req.body

    // Проверка существующего пользователя
    const existingUser = global.users.find(u => u.email === email)
    if (existingUser) {
      return res.status(400).json({ message: 'Пользователь с таким email уже существует' })
    }

    // Хеширование пароля
    const hashedPassword = await hashPassword(password)

    // Создание пользователя
    const newUser = {
      id: global.nextUserId++,
      email,
      password: hashedPassword,
      firstName,
      lastName,
      middleName,
      birthDate,
      phone,
      avatar: null,
      rating: 0,
      completedTasks: 0,
      role: 'user'
    }

    global.users.push(newUser)

    // Создание токена
    const token = generateToken(newUser.id)

    // Отправка данных без пароля
    const { password: _, ...userWithoutPassword } = newUser

    res.status(201).json({
      message: 'Регистрация успешна',
      token,
      user: userWithoutPassword
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при регистрации' })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body

    // Поиск пользователя
    const user = global.users.find(u => u.email === email)
    if (!user) {
      return res.status(401).json({ message: 'Неверный email или пароль' })
    }

    // Проверка пароля
    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Неверный email или пароль' })
    }

    // Создание токена
    const token = generateToken(user.id)

    // Отправка данных без пароля
    const { password: _, ...userWithoutPassword } = user

    res.json({
      message: 'Вход выполнен успешно',
      token,
      user: userWithoutPassword
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при входе' })
  }
}

exports.getMe = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(401).json({ message: 'Не авторизован' })
    }

    const decoded = jwt.verify(token, JWT_SECRET)
    const user = global.users.find(u => u.id === decoded.userId)

    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }

    const { password: _, ...userWithoutPassword } = user
    res.json(userWithoutPassword)
  } catch (error) {
    console.error(error)
    res.status(401).json({ message: 'Неверный токен' })
  }
}

exports.updateProfile = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token) {
      return res.status(401).json({ message: 'Не авторизован' })
    }

    const decoded = jwt.verify(token, JWT_SECRET)
    const userIndex = global.users.findIndex(u => u.id === decoded.userId)

    if (userIndex === -1) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }

    // Обновление данных
    const allowedUpdates = ['firstName', 'lastName', 'middleName', 'avatar']
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        global.users[userIndex][field] = req.body[field]
      }
    })

    const { password: _, ...userWithoutPassword } = global.users[userIndex]
    res.json(userWithoutPassword)
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Ошибка при обновлении профиля' })
  }
}