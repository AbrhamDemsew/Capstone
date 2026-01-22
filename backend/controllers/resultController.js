const connectDB = require('../config/dbConn');
const pool = connectDB();

exports.getResults = async (req, res) => {
    const { election_id } = req.params;

    try {
        const result = await pool.query(`
      SELECT c.id, c.name, c.party, COUNT(v.id) AS vote_count
      FROM candidates c
      LEFT JOIN votes v ON c.id = v.candidate_id
      WHERE c.election_id = $1
      GROUP BY c.id, c.name, c.party
      ORDER BY vote_count DESC
    `, [election_id]);

        res.json({
            success: true,
            election_id,
            results: result.rows
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
