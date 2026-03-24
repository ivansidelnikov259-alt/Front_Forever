const express = require('express')
const router = express.Router()
const vacancyController = require('../controllers/vacancyController')
const auth = require('../middleware/auth')

router.get('/', vacancyController.getVacancies)
router.get('/:id', vacancyController.getVacancyById)
router.get('/responded/my', auth, vacancyController.getRespondedVacancies) // Новый маршрут
router.post('/', auth, vacancyController.createVacancy)
router.put('/:id', auth, vacancyController.updateVacancy)
router.delete('/:id', auth, vacancyController.deleteVacancy)
router.post('/:id/respond', auth, vacancyController.respondToVacancy)
router.post('/:id/favorite', auth, vacancyController.toggleFavorite)
router.post('/:id/pin', auth, vacancyController.togglePin)

module.exports = router