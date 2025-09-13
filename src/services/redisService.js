const redis = require('redis');
const config = require('../config');
const logger = require('../utils/logger');

class RedisService {
    constructor() {
        this.client = null;
        this.connect();
    }
    
    async connect() {
        try {
            this.client = redis.createClient({
                url: config.redisUrl
            });
            
            this.client.on('error', (err) => {
                logger.error('Redis error:', err);
            });
            
            await this.client.connect();
            logger.info('Redis connected');
        } catch (error) {
            logger.error('Redis connection failed:', error);
        }
    }
    
    async setChallenge(id, data) {
        const key = `challenge:${id}`;
        await this.client.setEx(
            key,
            config.challengeExpiry,
            JSON.stringify(data)
        );
    }
    
    async getChallenge(id) {
        const key = `challenge:${id}`;
        const data = await this.client.get(key);
        return data ? JSON.parse(data) : null;
    }
    
    async deleteChallenge(id) {
        const key = `challenge:${id}`;
        await this.client.del(key);
    }
    
    async getLastClaim(address) {
        const key = `claim:${address.toLowerCase()}`;
        const timestamp = await this.client.get(key);
        return timestamp ? parseInt(timestamp) : null;
    }
    
    async recordClaim(address, txHash) {
        const claimKey = `claim:${address.toLowerCase()}`;
        const txKey = `tx:${txHash}`;
        
        await this.client.set(claimKey, Date.now().toString());
        await this.client.setEx(txKey, 86400, JSON.stringify({
            address,
            timestamp: Date.now(),
            amount: config.payoutAmount
        }));
        
        // Add to recent claims list
        await this.client.lPush('recent_claims', JSON.stringify({
            address,
            txHash,
            timestamp: Date.now()
        }));
        await this.client.lTrim('recent_claims', 0, 99);
    }
    
    async getRecentClaims() {
        const claims = await this.client.lRange('recent_claims', 0, 9);
        return claims.map(claim => JSON.parse(claim));
    }
}

module.exports = new RedisService();
