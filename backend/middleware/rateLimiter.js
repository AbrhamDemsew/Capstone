const rateLimit = require('express-rate-limit');

exports.authLimiter = rateLimit({
    windowMs: 5 * 60 * 1000, // 5 minutes
    max: 5, // max 5 requests per IP
    message: {
        success: false,
        message: "Too many attempts. Please wait and try again."
    }
});
