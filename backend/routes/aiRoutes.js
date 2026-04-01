const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const auth = require('../middlewares/auth');

router.post('/ask', auth, aiController.askAI);

module.exports = router;