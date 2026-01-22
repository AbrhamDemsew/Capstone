const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/dbConn');
const { getRefreshCookieOptions } = require('../utils/cookieOptions');


exports.loginAdmin = async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query('SELECT * FROM admins WHERE email=$1', [email]);
        const admin = result.rows[0];

        if (!admin) return res.status(404).json({ success: false, message: "Admin not found" });

        const valid = await bcrypt.compare(password, admin.password_hash);
        if (!valid) return res.status(401).json({ success: false, message: "Invalid password" });

        // Generate JWT tokens
        const accessToken = jwt.sign(
            { id: admin.id, role: 'admin' },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );

        const refreshToken = jwt.sign(
            { id: admin.id, role: 'admin' },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: '7d' }
        );

        // Save refresh token (one per admin session)
        await pool.query('DELETE FROM refresh_tokens WHERE admin_id = $1', [admin.id]);
        await pool.query(
            'INSERT INTO refresh_tokens (admin_id, token, expires_at) VALUES ($1, $2, NOW() + interval \'7 days\')',
            [admin.id, refreshToken]
        );

        res.cookie('jwt', refreshToken, getRefreshCookieOptions());

        res.json({
            success: true,
            accessToken,
            admin: { id: admin.id, email: admin.email, name: admin.name }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
