class FaucetAPI {
    constructor() {
        this.baseUrl = '/api';
    }
    
    async getChallenge(address) {
        const response = await fetch(`${this.baseUrl}/challenge`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ address })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Failed to get challenge');
        }
        
        return response.json();
    }
    
    async submitClaim(challengeId, nonce, address) {
        const response = await fetch(`${this.baseUrl}/claim`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                challengeId,
                nonce,
                address
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Claim failed');
        }
        
        return response.json();
    }
    
    async getStats() {
        const response = await fetch(`${this.baseUrl}/stats`);
        return response.json();
    }
}

const api = new FaucetAPI();
