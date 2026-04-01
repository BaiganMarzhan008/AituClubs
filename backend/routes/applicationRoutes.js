const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const auth = require('../middlewares/auth');
const checkRole = require('../middlewares/role');

router.post('/apply', auth, checkRole(['USER', 'LEADER', 'ADMIN']), applicationController.applyToClub);
router.get('/my-applications', auth, applicationController.getUserApplications);
router.get('/club/:clubId', auth, checkRole(['LEADER', 'ADMIN']), applicationController.getClubApplications);
router.put('/process', auth, checkRole(['LEADER', 'ADMIN']), applicationController.processApplication);
router.delete('/:id', auth, applicationController.deleteApplication);
router.post('/kick', auth, checkRole(['LEADER', 'ADMIN']), applicationController.kickMember);

module.exports = router;