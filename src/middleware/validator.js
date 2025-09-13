const { body, validationResult } = require('express-validator');

exports.validateChallenge = [
    body('address').isEthereumAddress().withMessage('Invalid Ethereum address'),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];

exports.validateClaim = [
    body('challengeId').isString().isLength({ min: 32, max: 32 }),
    body('nonce').isNumeric(),
    body('address').isEthereumAddress(),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    }
];
