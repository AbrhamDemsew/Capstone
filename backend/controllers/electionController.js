const connectDB = require('../config/dbConn');
const pool = connectDB();

exports.getElections = async (req, res) => {
    const result = await pool.query('SELECT * FROM elections WHERE is_active = TRUE');
    res.json(result.rows);
};

exports.getCandidates = async (req, res) => {
    const { election_id } = req.params;
    const result = await pool.query('SELECT * FROM candidates WHERE election_id=$1', [election_id]);
    res.json(result.rows);
};

exports.getElectionById = async (req, res) => {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM elections WHERE id=$1', [id]);
    res.json(result.rows[0]);
};

exports.getCandidateById = async (req, res) => {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM candidates WHERE id=$1', [id]);
    res.json(result.rows[0]);
};
