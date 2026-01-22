const axios = require('axios');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/dbConn');
const { getRefreshCookieOptions } = require('../utils/cookieOptions');

exports.verifyFaydaCredentials = async (req, res) => {
    const { FIN_number, phone_number } = req.body;

    try {
        const response = await axios.get('http://localhost:4000/citizens', {
            params: { FIN_number, phone_number }
        });

        const data = response.data;

        if (!data || data.length === 0) {
            return res.status(401).json({ success: false, message: "Invalid Fayda ID or phone number" });
        }

        res.json({
            success: true,
            message: "OTP sent to your phone (simulated)",
            FIN_number: data[0].FIN_number,
            name: data[0].name
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

exports.verifyOtpAndLogin = async (req, res) => {
    const { FIN_number, OTP } = req.body;

    try {
        // Step 1: Verify OTP via Fayda API
        const response = await axios.get('http://localhost:4000/citizens', {
            params: { FIN_number, OTP }
        });

        const data = response.data;
        if (!data || data.length === 0) {
            return res.status(401).json({ success: false, message: "Invalid OTP" });
        }

        const citizen = data[0];

        // Step 2: Check if user exists in DB
        let userResult = await pool.query(
            'SELECT id FROM users WHERE FIN_number = $1',
            [FIN_number]
        );

        let userId;
        if (userResult.rows.length === 0) {
            // Insert new user
            const insert = await pool.query(
                'INSERT INTO users (FIN_number, phone_number) VALUES ($1, $2) RETURNING id',
                [FIN_number, citizen.phone_number]
            );
            userId = insert.rows[0].id;
        } else {
            userId = userResult.rows[0].id;
        }

        // Step 3: Determine current election status for the voter
        const activeElectionResult = await pool.query(
            'SELECT id FROM elections WHERE is_active = TRUE ORDER BY id ASC LIMIT 1'
        );

        let hasVoted = false;
        let activeElectionId = null;

        if (activeElectionResult.rows.length) {
            activeElectionId = activeElectionResult.rows[0].id;
            const voteCheck = await pool.query(
                'SELECT 1 FROM votes WHERE voter_id = $1 AND election_id = $2 LIMIT 1',
                [userId, activeElectionId]
            );
            hasVoted = voteCheck.rows.length > 0;
        }

        // Step 4: Generate tokens
        const payload = { id: userId, role: 'voter' };
        const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
        const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

        // Step 5: Persist refresh token (one active token per voter)
        await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [userId]);
        await pool.query(
            'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + interval \'7 days\')',
            [userId, refreshToken]
        );

        res.cookie('jwt', refreshToken, getRefreshCookieOptions());

        res.json({
            success: true,
            accessToken,
            voter: {
                id: userId,
                FIN_number: citizen.FIN_number,
                name: citizen.name,
                hasVoted,
                activeElectionId
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

