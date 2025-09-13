#!/bin/bash
set -e

echo "Setting up Sepolia PoW Faucet..."

# Install dependencies
npm install

# Start Redis
redis-server --daemonize yes

# Create logs directory
mkdir -p logs

# Check for .env file
if [ ! -f .env ]; then
    cp .env.example .env
    echo "Please edit .env file with your configuration"
fi

echo "Setup complete!"
