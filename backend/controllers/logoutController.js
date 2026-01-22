const connectDB = require('../config/dbConn');
const pool = connectDB();

const handleLogout = async (req, res) => {
    // On Client, also delete the accessToken

    const cookies = req.cookies
    if (!cookies?.jwt) return res.sendStatus(204);

    const refreshToken = cookies.jwt;

    const foundUser = await pool.query('SELECT * FROM users WHERE refresh_token = $1', [refreshToken]);
    if (!foundUser.rows.length) {
        res.clearCookie('jwt', {
            httpOnly: true,
            maxAge: 24 * 60 * 60 * 1000
        });
        return res.status(204);
    }

    // delete refreshToken in db
    foundUser.refreshToken = '';
    const result = await pool.query(
        'UPDATE users SET refresh_token = $1 WHERE username = $2',
        ['', foundUser.rows[0].username]
    );
    console.log(result);

    res.clearCookie('jwt', {
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000
    });
    res.status(204).json({ "message": "you successfully logged out" });

}

module.exports = { handleLogout }
