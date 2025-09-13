const crypto = require('crypto');
const redisService = require('./redisService');
const config = require('../config');
const logger = require('../utils/logger');

class PowService {
    async createChallenge(address) {
        const challenge = crypto.randomBytes(32).toString('hex');
        const challengeId = crypto.randomBytes(16).toString('hex');
        
        const challengeData = {
            challenge,
            address: address.toLowerCase(),
            difficulty: config.difficulty,
            timestamp: Date.now(),
            expiresAt: Date.now() + (config.challengeExpiry * 1000)
        };
        
        await redisService.setChallenge(challengeId, challengeData);
        
        return {
            challengeId,
            challenge,
            difficulty: config.difficulty,
            prefix: '0'.repeat(config.difficulty),
            expiresIn: config.challengeExpiry
        };
    }
    
    async verifyProof(challengeId, nonce, address) {
        const challengeData = await redisService.getChallenge(challengeId);
        
        if (!challengeData) {
            logger.warn(`Invalid challenge: ${challengeId}`);
            return false;
        }
        
        if (challengeData.address !== address.toLowerCase()) {
            logger.warn(`Address mismatch: ${address}`);
            return false;
        }
        
        if (Date.now() > challengeData.expiresAt) {
            logger.warn(`Challenge expired: ${challengeId}`);
            return false;
        }
        
        // Verify the proof
        const solution = challengeData.challenge + nonce;
        const hash = crypto.createHash('sha256').update(solution).digest('hex');
        const prefix = '0'.repeat(challengeData.difficulty);
        
        if (!hash.startsWith(prefix)) {
            logger.warn(`Invalid proof: ${hash}`);
            return false;
        }
        
        // Delete used challenge
        await redisService.deleteChallenge(challengeId);
        
        return true;
    }
    
    async checkCooldown(address) {
        const lastClaim = await redisService.getLastClaim(address);
        
        if (!lastClaim) {
            return { eligible: true };
        }
        
        const timeSinceLastClaim = Date.now() - lastClaim;
        const cooldownMs = config.claimCooldown * 1000;
        
        if (timeSinceLastClaim < cooldownMs) {
            return {
                eligible: false,
                remainingTime: Math.ceil((cooldownMs - timeSinceLastClaim) / 1000)
            };
        }
        
        return { eligible: true };
    }
    
    async recordClaim(address, txHash) {
        await redisService.recordClaim(address, txHash);
    }
}

module.exports = new PowService();
