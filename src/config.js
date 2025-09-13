const { ethers } = require('ethers');
require('dotenv').config();

const config = {
    // Network
    network: 'Sepolia',
    chainId: 11155111,
    rpcUrl: process.env.SEPOLIA_RPC_URL || 'https://rpc.sepolia.org',
    
    // Faucet wallet
    privateKey: process.env.FAUCET_PRIVATE_KEY,
    
    // Faucet settings
    payoutAmount: process.env.FAUCET_AMOUNT || '0.01',
    difficulty: parseInt(process.env.DIFFICULTY) || 4,
    challengeExpiry: parseInt(process.env.CHALLENGE_EXPIRY) || 300,
    claimCooldown: parseInt(process.env.CLAIM_COOLDOWN) || 86400,
    
    // Server
    port: process.env.PORT || 3000,
    
    // Redis
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
    
    // Rate limiting
    maxRequestsPerHour: parseInt(process.env.MAX_REQUESTS_PER_HOUR) || 10,
    
    // Logging
    logLevel: process.env.LOG_LEVEL || 'info',
};

// Initialize provider and wallet
if (config.privateKey) {
    const provider = new ethers.JsonRpcProvider(config.rpcUrl);
    const wallet = new ethers.Wallet(config.privateKey, provider);
    config.provider = provider;
    config.wallet = wallet;
    config.faucetAddress = wallet.address;
}

module.exports = config;
