const { ethers } = require('ethers');
const fs = require('fs');

const wallet = ethers.Wallet.createRandom();

console.log('New Wallet Created:');
console.log('==================');
console.log('Address:', wallet.address);
console.log('Private Key:', wallet.privateKey);
console.log('Mnemonic:', wallet.mnemonic.phrase);
console.log('');
console.log('Fund this address with Sepolia ETH from:');
console.log('- https://sepoliafaucet.com');
console.log('- https://www.alchemy.com/faucets/ethereum-sepolia');
