const connectDB = require('../config/dbConn');
const pool = connectDB();

exports.castVote = async (req, res) => {
    const { election_id, candidate_id } = req.body;
    const voterId = req.user.id;

    try {
        const check = await pool.query(
            'SELECT * FROM votes WHERE voter_id=$1 AND election_id=$2',
            [voterId, election_id]
        );

        if (check.rows.length > 0) {
            return res.status(400).json({ success: false, message: "You already voted in this election." });
        }

        await pool.query(
            'INSERT INTO votes (voter_id, election_id, candidate_id) VALUES ($1, $2, $3)',
            [voterId, election_id, candidate_id]
        );

        res.json({ success: true, message: "Vote recorded successfully." });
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

