const crypto = require('crypto');

exports.generateChallenge = () => {
    return crypto.randomBytes(32).toString('hex');
};

exports.generateId = () => {
    return crypto.randomBytes(16).toString('hex');
};

exports.hash = (data) => {
    return crypto.createHash('sha256').update(data).digest('hex');
};

exports.verifyDifficulty = (hash, difficulty) => {
    const prefix = '0'.repeat(difficulty);
    return hash.startsWith(prefix);
};
