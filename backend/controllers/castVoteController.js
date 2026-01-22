const pool = require('../config/db');

exports.castVote = async (req, res) => {
    const { election_id, candidate_id } = req.body;
    const voterId = req.user.id;

    try {
        // Check if user already voted
        const existingVote = await pool.query(
            'SELECT candidate_id FROM votes WHERE voter_id=$1 AND election_id=$2',
            [voterId, election_id]
        );

        let finalCandidateId = candidate_id;

        if (existingVote.rows.length > 0) {
            finalCandidateId = existingVote.rows[0].candidate_id;
        } else {
            // Record new vote
            await pool.query(
                'INSERT INTO votes (voter_id, election_id, candidate_id) VALUES ($1, $2, $3)',
                [voterId, election_id, candidate_id]
            );
        }

        // Fetch candidate details
        const candidateResult = await pool.query(
            'SELECT name, party, description FROM candidates WHERE id=$1',
            [finalCandidateId]
        );

        const candidate = candidateResult.rows[0];

        res.json({
            success: true,
            alreadyVoted: existingVote.rows.length > 0,
            message: existingVote.rows.length > 0
                ? "You have already voted in this election."
                : "Your vote has been recorded.",
            candidate: {
                name: candidate.name,
                party: candidate.party,
                description: candidate.description
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
