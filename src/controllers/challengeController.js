const powService = require('../services/powService');
const { validateAddress } = require('../utils/validators');
const logger = require('../utils/logger');

exports.generateChallenge = async (req, res, next) => {
    try {
        const { address } = req.body;
        
        // Validate address
        if (!validateAddress(address)) {
            return res.status(400).json({
                error: 'Invalid Ethereum address'
            });
        }
        
        // Check cooldown
        const canClaim = await powService.checkCooldown(address);
        if (!canClaim.eligible) {
            return res.status(429).json({
                error: 'Please wait before claiming again',
                nextClaimIn: canClaim.remainingTime
            });
        }
        
        // Generate challenge
        const challenge = await powService.createChallenge(address);
        
        logger.info(`Challenge created for ${address}`);
        res.json(challenge);
        
    } catch (error) {
        logger.error('Challenge generation error:', error);
        next(error);
    }
};
