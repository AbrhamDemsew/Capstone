const { pool } = require('../config/dbConn');

exports.castVote = async (req, res) => {
    const { election_id, candidate_id } = req.body;
    const voterId = req.user.id;

    if (!election_id || !candidate_id) {
        return res.status(400).json({ success: false, message: 'Election and candidate are required.' });
    }

    try {
        const electionResult = await pool.query('SELECT is_active FROM elections WHERE id = $1', [election_id]);
        if (!electionResult.rows.length) {
            return res.status(404).json({ success: false, message: 'Election not found.' });
        }

        if (!electionResult.rows[0].is_active) {
            return res.status(400).json({ success: false, message: 'This election is no longer active.' });
        }

        const candidateResult = await pool.query(
            'SELECT id, name, party, description FROM candidates WHERE id = $1 AND election_id = $2',
            [candidate_id, election_id]
        );

        if (!candidateResult.rows.length) {
            return res.status(404).json({ success: false, message: 'Candidate not found for this election.' });
        }

        const existingVote = await pool.query(
            'SELECT id FROM votes WHERE voter_id = $1 AND election_id = $2',
            [voterId, election_id]
        );

        if (existingVote.rows.length > 0) {
            return res.status(400).json({ success: false, message: 'You already voted in this election.' });
        }

        await pool.query(
            'INSERT INTO votes (voter_id, election_id, candidate_id) VALUES ($1, $2, $3)',
            [voterId, election_id, candidate_id]
        );

        res.json({ success: true, message: 'Vote recorded successfully.', candidate: candidateResult.rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};


// ✅ GET /api/vote/:id/candidates
exports.getVoteCandidates = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            'SELECT id, name, party, description FROM candidates WHERE election_id = $1',
            [id]
        );

        res.json({
            success: true,
            election_id: id,
            candidates: result.rows
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.getVoterStatus = async (req, res) => {
    const { id } = req.params;
    const voterId = req.user.id;

    try {
        const voteResult = await pool.query(
            'SELECT candidate_id FROM votes WHERE voter_id = $1 AND election_id = $2',
            [voterId, id]
        );

        if (!voteResult.rows.length) {
            return res.json({ success: true, hasVoted: false });
        }

        const candidate = await pool.query(
            'SELECT id, name, party, description FROM candidates WHERE id = $1',
            [voteResult.rows[0].candidate_id]
        );

        return res.json({ success: true, hasVoted: true, candidate: candidate.rows[0] });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
};

