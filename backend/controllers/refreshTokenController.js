const jwt = require('jsonwebtoken');
const connectDB = require('../config/dbConn');
const pool = connectDB();

exports.refreshToken = async (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(401).json({ success: false, message: "No token provided" });

    try {
        const result = await pool.query('SELECT * FROM refresh_tokens WHERE token=$1', [token]);
        if (!result.rows.length) return res.status(403).json({ success: false, message: "Invalid refresh token" });

        jwt.verify(token, process.env.JWT_REFRESH_SECRET, (err, user) => {
            if (err) return res.status(403).json({ success: false, message: "Token expired or invalid" });

            const newAccessToken = jwt.sign(
                { id: user.id, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: '15m' }
            );

            res.json({ success: true, accessToken: newAccessToken });
        });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
