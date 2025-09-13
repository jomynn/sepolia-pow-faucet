const rateLimit = require('express-rate-limit');
const config = require('../config');

exports.challenge = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: config.maxRequestsPerHour,
    message: 'Too many requests, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
});

exports.claim = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 3,
    message: 'Too many claim attempts, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
});
