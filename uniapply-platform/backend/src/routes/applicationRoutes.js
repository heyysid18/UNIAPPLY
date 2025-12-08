const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.post('/', verifyToken, applicationController.createApplication);
router.get('/my', verifyToken, applicationController.getMyApplications);
router.get('/:id', verifyToken, applicationController.getApplicationById);
router.post('/:id/submit', verifyToken, applicationController.submitApplication);
router.post('/:id/withdraw', verifyToken, applicationController.withdrawApplication);

// Admin Routes
router.get('/', [verifyToken, isAdmin], applicationController.getAllApplications); // Filter?
router.put('/:id/status', [verifyToken, isAdmin], applicationController.updateStatus);
router.post('/:id/notes', [verifyToken, isAdmin], applicationController.addNote);

module.exports = router;
