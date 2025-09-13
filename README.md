# Sepolia PoW Faucet

A Proof of Work protected faucet for the Sepolia testnet.

## Features
- PoW protection against abuse
- Rate limiting
- Redis-based session management
- Docker support
- Comprehensive logging
- Health monitoring

## Quick Start

1. Install dependencies:
```bash
npm install
```

2. Configure environment:
```bash
cp .env.example .env
# Edit .env with your settings
```

3. Generate wallet:
```bash
node scripts/create-wallet.js
```

4. Start Redis:
```bash
redis-server
```

5. Run the faucet:
```bash
npm start
```

## Docker Deployment

```bash
docker-compose -f docker/docker-compose.yml up -d
```

## Configuration

Edit `.env` file:
- `SEPOLIA_RPC_URL`: Sepolia RPC endpoint
- `FAUCET_PRIVATE_KEY`: Wallet private key
- `FAUCET_AMOUNT`: ETH amount per claim
- `DIFFICULTY`: PoW difficulty (zeros required)

## API Endpoints

- `POST /api/challenge` - Get PoW challenge
- `POST /api/claim` - Submit solution and claim
- `GET /api/stats` - Faucet statistics
- `GET /api/health` - Health check

## License

MIT
