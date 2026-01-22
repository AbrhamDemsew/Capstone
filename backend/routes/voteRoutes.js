const express = require('express');
const router = express.Router();
const { castVote } = require('../controllers/voteController');
const { verifyToken } = require('../middleware/authMiddleware');

// Cast a vote (protected route)
router.post('/submit', verifyToken, castVote);

module.exports = router;
