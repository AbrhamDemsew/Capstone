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

        return res.json({ success: true, accessToken: newAccessToken });
    } catch (err) {
        return res.status(500).json({ success: false, error: err.message });
    }
};
