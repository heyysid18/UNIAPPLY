const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/upload', [verifyToken, upload.single('file')], documentController.uploadDocument);
router.post('/config', [verifyToken, isAdmin], documentController.createConfig);
router.get('/config', [verifyToken], documentController.getConfigs); // Allow all authenticated users to see types
router.get('/all', [verifyToken, isAdmin], documentController.getAllDocuments); // ADMIN: See all (orphan + linked)
router.get('/:id', [verifyToken], documentController.getDocument);
router.put('/:id', [verifyToken], documentController.updateDocument); // Student update
router.put('/:id/verify', [verifyToken, isAdmin], documentController.verifyDocument); // Admin verify

module.exports = router;
