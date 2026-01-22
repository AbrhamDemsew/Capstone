const express = require('express');
const router = express.Router();
const { castVote, getVoterStatus } = require('../controllers/voteController');
const { verifyToken } = require('../middleware/authMiddleware');

// Cast a vote (protected route)
router.post('/submit', verifyToken, castVote);
router.get('/:id/status', verifyToken, getVoterStatus);

module.exports = router;
