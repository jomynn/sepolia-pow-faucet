const powService = require('../services/powService');
const ethereumService = require('../services/ethereumService');
const logger = require('../utils/logger');

exports.processClaim = async (req, res, next) => {
    try {
        const { challengeId, nonce, address } = req.body;
        
        // Verify proof of work
        const isValid = await powService.verifyProof(challengeId, nonce, address);
        if (!isValid) {
            return res.status(400).json({
                error: 'Invalid proof of work'
            });
        }
        
        // Check faucet balance
        const hasBalance = await ethereumService.checkBalance();
        if (!hasBalance) {
            return res.status(503).json({
                error: 'Faucet is empty, please try again later'
            });
        }
        
        // Send transaction
        const result = await ethereumService.sendFunds(address);
        
        // Record claim
        await powService.recordClaim(address, result.txHash);
        
        logger.info(`Claim successful: ${address} - ${result.txHash}`);
        res.json(result);
        
    } catch (error) {
        logger.error('Claim processing error:', error);
        next(error);
    }
};
