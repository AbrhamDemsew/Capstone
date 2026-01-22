const axios = require('axios'); // not needed here but consistent
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/dbConn');
const pool = connectDB();


exports.loginAdmin = async (req, res) => {
    const { email, password } = req.body;

    try {
        const result = await pool.query('SELECT * FROM admins WHERE email=$1', [email]);
        const admin = result.rows[0];

        if (!admin) return res.status(404).json({ success: false, message: "Admin not found" });

        const valid = await bcrypt.compare(password, admin.password_hash);
        if (!valid) return res.status(401).json({ success: false, message: "Invalid password" });

        // ✅ Generate JWT tokens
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

        // ✅ Save refresh token
        await pool.query(
            'INSERT INTO refresh_tokens (admin_id, token, expires_at) VALUES ($1, $2, NOW() + interval \'7 days\')',
            [admin.id, refreshToken]
        );

        res.json({
            success: true,
            accessToken,
            refreshToken,
            admin: { id: admin.id, email: admin.email, name: admin.name }
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
