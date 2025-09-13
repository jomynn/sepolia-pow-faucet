class PoWMiner {
    constructor() {
        this.mining = false;
    }
    
    async mine(challenge, difficulty, onProgress) {
        this.mining = true;
        const prefix = '0'.repeat(difficulty);
        let nonce = 0;
        let hash = '';
        const startTime = Date.now();
        
        while (this.mining && !hash.startsWith(prefix)) {
            nonce++;
            hash = await this.sha256(challenge + nonce);
            
            // Update progress
            if (nonce % 1000 === 0) {
                const progress = Math.min((nonce / 100000) * 100, 90);
                if (onProgress) {
                    onProgress(progress, nonce, hash);
                }
                
                // Allow UI to update
                await new Promise(resolve => setTimeout(resolve, 0));
            }
            
            // Timeout after 5 minutes
            if (Date.now() - startTime > 300000) {
                throw new Error('Mining timeout');
            }
        }
        
        this.mining = false;
        return { nonce, hash };
    }
    
    async sha256(message) {
        const msgBuffer = new TextEncoder().encode(message);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }
    
    stop() {
        this.mining = false;
    }
}

const miner = new PoWMiner();
