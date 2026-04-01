const express = require('express');
const router = express.Router();
const clubController = require('../controllers/clubController');
const auth = require('../middlewares/auth');
const checkRole = require('../middlewares/role');

router.post('/', auth, checkRole(['ADMIN']), clubController.createClub);
router.get('/', clubController.getClubs);
router.get('/:id', clubController.getClubById);
router.put('/:id', auth, checkRole(['ADMIN', 'LEADER']), clubController.updateClub);
router.delete('/:id', auth, checkRole(['ADMIN']), clubController.deleteClub);
router.post('/assign-leader', auth, checkRole(['ADMIN']), clubController.assignLeader);

module.exports = router;