const express = require('express');
const router = express.Router();
const { getResults } = require('../controllers/resultController');
const { verifyToken, verifyAdmin } = require('../middleware/authMiddleware');

// Results route restricted to admins only
router.get('/:election_id', verifyToken, verifyAdmin, getResults);

module.exports = router;
