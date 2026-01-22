const express = require('express');
const router = express.Router();
const { authLimiter } = require('../middleware/rateLimiter');
const {
    verifyFaydaCredentials,
    verifyOtpAndLogin
} = require('../controllers/authController');
const { refreshToken } = require('../controllers/refreshTokenController');
const { handleLogout } = require('../controllers/logoutController');

router.post('/verify-fayda', authLimiter, verifyFaydaCredentials);
router.post('/verify-otp', authLimiter, verifyOtpAndLogin);
router.post('/refresh', refreshToken);
router.post('/logout', handleLogout);

module.exports = router;
