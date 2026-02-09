const express = require('express');
const router = express.Router();
const {
  getTickets,
  getTicket,
  createTicket,
  updateTicket,
  deleteTicket,
  updateTicketStatus
} = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

router.route('/')
  .get(protect, getTickets)
  .post(protect, createTicket);

router.route('/:id')
  .get(protect, getTicket)
  .put(protect, updateTicket)
  .delete(protect, deleteTicket);

router.patch('/:id/status', protect, updateTicketStatus);

module.exports = router;