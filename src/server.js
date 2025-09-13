const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');
require('dotenv').config();

const config = require('./config');
const logger = require('./utils/logger');
const errorHandler = require('./middleware/errorHandler');
const rateLimiter = require('./middleware/rateLimiter');

// Import controllers
const challengeController = require('./controllers/challengeController');
const claimController = require('./controllers/claimController');
const statsController = require('./controllers/statsController');

// Initialize Express app
const app = express();

// Security middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));

// Middleware
app.use(cors());
app.use(compression());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Logging
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.path} - ${req.ip}`);
    next();
});

// API Routes
app.post('/api/challenge', rateLimiter.challenge, challengeController.generateChallenge);
app.post('/api/claim', rateLimiter.claim, claimController.processClaim);
app.get('/api/stats', statsController.getStats);
app.get('/api/health', statsController.healthCheck);

// Error handling
app.use(errorHandler);

// Start server
const PORT = config.port || 3000;
app.listen(PORT, () => {
    logger.info(`Sepolia PoW Faucet running on port ${PORT}`);
    logger.info(`Faucet address: ${config.faucetAddress}`);
    logger.info(`Network: ${config.network}`);
    logger.info(`Difficulty: ${config.difficulty}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM received, shutting down gracefully');
    process.exit(0);
});

module.exports = app;
