const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const auth = require('../middlewares/auth');
const checkRole = require('../middlewares/role');

router.get('/', eventController.getEvents);
router.get('/club/:clubId', eventController.getClubEvents);
router.post('/', auth, checkRole(['LEADER', 'ADMIN']), eventController.createEvent);
router.put('/:id', auth, checkRole(['LEADER', 'ADMIN']), eventController.updateEvent);
router.delete('/:id', auth, checkRole(['LEADER', 'ADMIN']), eventController.deleteEvent);

module.exports = router;