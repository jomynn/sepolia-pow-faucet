class FaucetApp {
    constructor() {
        this.init();
    }
    
    init() {
        this.loadStats();
        this.setupEventListeners();
        setInterval(() => this.loadStats(), 30000); // Refresh stats every 30s
    }
    
    setupEventListeners() {
        const addressInput = document.getElementById('addressInput');
        addressInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.startClaim();
            }
        });
    }
    
    async loadStats() {
        try {
            const stats = await api.getStats();
            
            document.getElementById('faucetBalance').textContent = `${stats.balance} ETH`;
            document.getElementById('payoutAmount').textContent = `${stats.config.payoutAmount} ETH`;
            document.getElementById('difficulty').textContent = `${stats.config.difficulty} zeros`;
            document.getElementById('network').textContent = stats.config.network;
            
            // Update recent claims
            if (stats.recentClaims && stats.recentClaims.length > 0) {
                const claimsList = document.getElementById('claimsList');
                claimsList.innerHTML = stats.recentClaims.map(claim => {
                    const shortAddress = `${claim.address.substr(0, 6)}...${claim.address.substr(-4)}`;
                    const shortTx = `${claim.txHash.substr(0, 6)}...${claim.txHash.substr(-4)}`;
                    return `<li>${shortAddress} - <a href="https://sepolia.etherscan.io/tx/${claim.txHash}" target="_blank">${shortTx}</a></li>`;
                }).join('');
            }
        } catch (error) {
            console.error('Failed to load stats:', error);
        }
    }
    
    async startClaim() {
        const address = document.getElementById('addressInput').value.trim();
        const button = document.getElementById('claimButton');
        const progressContainer = document.getElementById('progressContainer');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        const statusMessage = document.getElementById('statusMessage');
        
        // Validate address
        if (!/^0x[a-fA-F0-9]{40}$/i.test(address)) {
            this.showStatus('Please enter a valid Ethereum address', 'error');
            return;
        }
        
        button.disabled = true;
        button.textContent = 'Processing...';
        progressContainer.classList.remove('hidden');
        statusMessage.style.display = 'none';
        
        try {
            // Step 1: Get challenge
            progressText.textContent = 'Getting challenge from server...';
            const challenge = await api.getChallenge(address);
            
            // Step 2: Mine
            progressText.textContent = `Mining with difficulty ${challenge.difficulty}...`;
            const solution = await miner.mine(
                challenge.challenge,
                challenge.difficulty,
                (progress, nonce, hash) => {
                    progressFill.style.width = `${progress}%`;
                    progressText.textContent = `Mining... Nonce: ${nonce}`;
                }
            );
            
            // Step 3: Submit claim
            progressFill.style.width = '100%';
            progressText.textContent = 'Submitting claim...';
            
            const result = await api.submitClaim(
                challenge.challengeId,
                solution.nonce,
                address
            );
            
            // Success
            this.showStatus(
                `Success! ${result.amount} ETH sent!<br>
                <a href="${result.explorer}" target="_blank">View transaction</a>`,
                'success'
            );
            
            // Reload stats
            this.loadStats();
            
        } catch (error) {
            this.showStatus(`Error: ${error.message}`, 'error');
        } finally {
            button.disabled = false;
            button.textContent = 'Get Test ETH';
            progressContainer.classList.add('hidden');
            progressFill.style.width = '0%';
        }
    }
    
    showStatus(message, type) {
        const statusMessage = document.getElementById('statusMessage');
        statusMessage.innerHTML = message;
        statusMessage.className = `status-message ${type}`;
        statusMessage.style.display = 'block';
        
        if (type === 'success') {
            setTimeout(() => {
                statusMessage.style.display = 'none';
            }, 30000);
        }
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new FaucetApp();
});
