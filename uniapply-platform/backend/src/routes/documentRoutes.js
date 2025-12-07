const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', [verifyToken, upload.single('file')], documentController.uploadDocument);
router.put('/:id/verify', [verifyToken, isAdmin], documentController.verifyDocument);

module.exports = router;
