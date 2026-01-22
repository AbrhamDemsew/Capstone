const { pool } = require('../config/dbConn');
const { getRefreshCookieOptions } = require('../utils/cookieOptions');

const handleLogout = async (req, res) => {
    const refreshToken = req.cookies?.jwt;
    if (!refreshToken) {
        return res.sendStatus(204);
    }

    try {
        await pool.query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
        const cookieOptions = getRefreshCookieOptions();
        res.clearCookie('jwt', { ...cookieOptions, maxAge: 0 });
        return res.sendStatus(204);
    } catch (error) {
        return res.status(500).json({ success: false, error: error.message });
    }
};

module.exports = { handleLogout };
