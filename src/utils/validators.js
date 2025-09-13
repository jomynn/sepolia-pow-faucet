const { ethers } = require('ethers');

exports.validateAddress = (address) => {
    try {
        return ethers.isAddress(address);
    } catch {
        return false;
    }
};

exports.validateHex = (hex) => {
    return /^0x[0-9a-fA-F]+$/.test(hex);
};

exports.sanitizeInput = (input) => {
    if (typeof input !== 'string') return '';
    return input.trim().toLowerCase();
};
