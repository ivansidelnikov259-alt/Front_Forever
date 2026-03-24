const express = require('express')
const router = express.Router()
const userController = require('../controllers/userController')
const auth = require('../middleware/auth')

router.get('/:id', userController.getUserById)
router.post('/:id/rate', auth, userController.rateUser)
router.get('/:id/ratings', userController.getUserRatings)

module.exports = router