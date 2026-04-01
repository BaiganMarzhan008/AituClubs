const express = require('express');
const router = express.Router();
const upload = require('../middlewares/upload');
const uploadController = require('../controllers/uploadController');
const auth = require('../middlewares/auth');

router.post('/', auth, upload.single('file'), uploadController.uploadFile);

module.exports = router;