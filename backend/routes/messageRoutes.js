const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const auth = require('../middlewares/auth');

router.get('/club/:clubId', auth, messageController.getClubMessages);
router.post('/', auth, messageController.sendMessage);
router.put('/:id', auth, messageController.updateMessage);
router.delete('/:id', auth, messageController.deleteMessage);

module.exports = router;