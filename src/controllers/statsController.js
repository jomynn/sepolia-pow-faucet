const ethereumService = require('../services/ethereumService');
const redisService = require('../services/redisService');
const config = require('../config');
const logger = require('../utils/logger');

exports.getStats = async (req, res, next) => {
    try {
        const stats = await ethereumService.getFaucetStats();
        const recentClaims = await redisService.getRecentClaims();
        
        res.json({
            ...stats,
            recentClaims,
            config: {
                network: config.network,
                difficulty: config.difficulty,
                payoutAmount: config.payoutAmount,
                cooldown: config.claimCooldown
            }
        });
    } catch (error) {
        logger.error('Stats error:', error);
        next(error);
    }
};

exports.healthCheck = async (req, res) => {
    try {
        const health = await ethereumService.checkHealth();
        res.json(health);
    } catch (error) {
        res.status(503).json({
            status: 'unhealthy',
            error: error.message
        });
    }
};
