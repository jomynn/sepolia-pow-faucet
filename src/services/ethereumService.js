const { ethers } = require('ethers');
const config = require('../config');
const logger = require('../utils/logger');

class EthereumService {
    constructor() {
        this.provider = config.provider;
        this.wallet = config.wallet;
        this.payoutAmount = ethers.parseEther(config.payoutAmount);
    }
    
    async checkBalance() {
        try {
            const balance = await this.provider.getBalance(this.wallet.address);
            return balance >= this.payoutAmount;
        } catch (error) {
            logger.error('Balance check error:', error);
            return false;
        }
    }
    
    async sendFunds(toAddress) {
        try {
            const tx = await this.wallet.sendTransaction({
                to: toAddress,
                value: this.payoutAmount,
                gasLimit: 21000
            });
            
            logger.info(`Transaction sent: ${tx.hash}`);
            
            return {
                success: true,
                txHash: tx.hash,
                amount: config.payoutAmount,
                explorer: `https://sepolia.etherscan.io/tx/${tx.hash}`
            };
        } catch (error) {
            logger.error('Transaction error:', error);
            throw new Error('Failed to send transaction');
        }
    }
    
    async getFaucetStats() {
        const balance = await this.provider.getBalance(this.wallet.address);
        const blockNumber = await this.provider.getBlockNumber();
        
        return {
            faucetAddress: this.wallet.address,
            balance: ethers.formatEther(balance),
            blockNumber,
            chainId: config.chainId,
            network: config.network
        };
    }
    
    async checkHealth() {
        try {
            const [balance, blockNumber] = await Promise.all([
                this.provider.getBalance(this.wallet.address),
                this.provider.getBlockNumber()
            ]);
            
            return {
                status: 'healthy',
                faucetAddress: this.wallet.address,
                balance: ethers.formatEther(balance),
                blockNumber,
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            throw error;
        }
    }
}

module.exports = new EthereumService();
