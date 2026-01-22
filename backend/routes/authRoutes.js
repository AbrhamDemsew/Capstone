const express = require('express');
const router = express.Router();
const { authLimiter } = require('../middleware/rateLimiter')
const {
    verifyFaydaCredentials,
    verifyOtpAndLogin
} = require('../controllers/authController');

router.post('/verify-fayda', authLimiter, verifyFaydaCredentials);
router.post('/verify-otp', authLimiter, verifyOtpAndLogin);

module.exports = router;
