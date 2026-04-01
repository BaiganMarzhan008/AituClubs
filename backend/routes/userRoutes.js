const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middlewares/auth');
const checkRole = require('../middlewares/role');

router.get('/profile', auth, userController.getProfile);
router.put('/profile', auth, userController.updateProfile);
router.delete('/profile', auth, userController.deleteProfile);
router.put('/change-password', auth, userController.changePassword);

router.get('/', auth, checkRole(['ADMIN']), userController.getAllUsers);
router.delete('/:id', auth, checkRole(['ADMIN']), userController.deleteUser);

module.exports = router;