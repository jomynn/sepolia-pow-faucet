#!/bin/bash

while true; do
    clear
    echo "=== SEPOLIA FAUCET MONITOR ==="
    echo "Date: $(date)"
    echo ""
    
    # Check if faucet is running
    if curl -s http://localhost:3000/api/health > /dev/null; then
        echo "Status: ONLINE"
        curl -s http://localhost:3000/api/stats | python3 -m json.tool
    else
        echo "Status: OFFLINE"
    fi
    
    echo ""
    echo "Press Ctrl+C to exit"
    sleep 10
done
