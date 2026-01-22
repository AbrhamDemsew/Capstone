const allowedOrigins = require('./allowedOrigins');

const corsOptions = {
    origin: (origin, callback) => {
        // The `!origin` check is crucial. It allows server-to-server requests,
        // REST tools (like Postman), and situations where the browser omits the
        // Origin header for same-site requests.
        if (allowedOrigins.includes(origin) || !origin) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'HEAD'],
    credentials: true,
    optionsSuccessStatus: 200,
};

module.exports = corsOptions;