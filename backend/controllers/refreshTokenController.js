const axios = require('axios');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/dbConn');
const { getRefreshCookieOptions } = require('../utils/cookieOptions');

exports.refreshToken = async (req, res) => {
    const refreshToken = req.cookies?.jwt;
    if (!refreshToken) {
        return res.status(401).json({ success: false, message: 'No refresh token provided' });
    }

    try {
        const result = await pool.query('SELECT * FROM refresh_tokens WHERE token = $1', [refreshToken]);
        if (!result.rows.length) {
            return res.status(403).json({ success: false, message: 'Invalid refresh token' });
        }

        let decoded;
        try {
            decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        } catch (error) {
            await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
            return res.status(403).json({ success: false, message: 'Token expired or invalid' });
        }

        const tokenRow = result.rows[0];
        const ownerColumn = tokenRow.user_id ? 'user_id' : 'admin_id';
        const ownerId = tokenRow[ownerColumn];

        if (!ownerId || ownerId !== decoded.id) {
            return res.status(403).json({ success: false, message: 'Token does not match session' });
        }

        const payload = { id: decoded.id, role: decoded.role };
        const newAccessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
        const newRefreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });

        await pool.query(
            `UPDATE refresh_tokens SET token = $1, expires_at = NOW() + interval '7 days' WHERE ${ownerColumn} = $2`,
            [newRefreshToken, ownerId]
        );

        res.cookie('jwt', newRefreshToken, getRefreshCookieOptions());

        let userPayload = { id: ownerId, role: decoded.role };

        if (decoded.role === 'admin') {
            const adminResult = await pool.query('SELECT id, name, email FROM admins WHERE id = $1', [ownerId]);

            if (!adminResult.rows.length) {
                return res.status(403).json({ success: false, message: 'Admin session no longer valid' });
            }

            const admin = adminResult.rows[0];
            userPayload = {
                id: admin.id,
                role: 'admin',
                name: admin.name,
                email: admin.email
            };
        } else {
            const voterResult = await pool.query('SELECT id, fin_number FROM users WHERE id = $1', [ownerId]);

            if (!voterResult.rows.length) {
                return res.status(403).json({ success: false, message: 'Voter session no longer valid' });
            }

            const voter = voterResult.rows[0];

            let voterName = null;
            try {
                const faydaResponse = await axios.get('http://localhost:4000/citizens', {
                    params: { FIN_number: voter.fin_number }
                });

                if (Array.isArray(faydaResponse.data) && faydaResponse.data.length) {
                    voterName = faydaResponse.data[0].name;
                }
            } catch (error) {
                voterName = null;
            }

            const activeElectionResult = await pool.query(
                'SELECT id FROM elections WHERE is_active = TRUE ORDER BY id ASC LIMIT 1'
            );

            let hasVoted = false;
            let activeElectionId = null;

            if (activeElectionResult.rows.length) {
                activeElectionId = activeElectionResult.rows[0].id;
                const voteCheck = await pool.query(
                    'SELECT 1 FROM votes WHERE voter_id = $1 AND election_id = $2 LIMIT 1',
                    [ownerId, activeElectionId]
                );
                hasVoted = voteCheck.rows.length > 0;
            }

            userPayload = {
                id: ownerId,
                role: 'voter',
                name: voterName || 'Registered Voter',
                FIN_number: voter.fin_number,
                hasVoted,
                activeElectionId
            };
        }

        return res.json({ success: true, accessToken: newAccessToken, user: userPayload });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
};
