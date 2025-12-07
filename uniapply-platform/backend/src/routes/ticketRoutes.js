const express = require('express');
const router = express.Router();
const ticketController = require('../controllers/ticketController');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.post('/', verifyToken, ticketController.createTicket);
router.get('/', verifyToken, ticketController.getTickets);
router.patch('/:id/status', [verifyToken, isAdmin], ticketController.updateTicketStatus);

module.exports = router;
