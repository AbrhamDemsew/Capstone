const rateLimit = require('express-rate-limit');

exports.authLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute window
    max: 10, // allow up to 10 attempts per minute per IP
    message: {
        success: false,
        message: "Too many attempts. Please wait and try again."
    }
});
