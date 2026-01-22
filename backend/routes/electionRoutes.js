const express = require('express');
const router = express.Router();
const { getVoteCandidates } = require('../controllers/voteController');
const {
    getElections,
    getElectionById,
    getCandidateById
} = require('../controllers/electionController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/', verifyToken, getElections);
router.get('/:id/candidates', verifyToken, getVoteCandidates);
router.get('/:id', verifyToken, getElectionById);
router.get('/candidates/:id', verifyToken, getCandidateById);

module.exports = router;