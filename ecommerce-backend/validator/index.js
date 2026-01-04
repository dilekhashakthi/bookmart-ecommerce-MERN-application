const { check, validationResult } = require('express-validator');

exports.userSignupValidator = [
    check('name', 'Name is required').notEmpty(),
    check('email')
        .matches(/.+\@.+\..+/)
        .withMessage('Email must contain @')
        .isLength({ min: 4, max: 32 })
        .withMessage('Email must be between 4 to 32 characters'),
    check('password', 'Password is required').notEmpty(),
    check('password')
        .isLength({ min: 6 })
        .withMessage('Password must contain at least 6 characters')
        .matches(/\d/)
        .withMessage('Password must contain a number'),
    
    // Middleware to handle validation errors
    (request, response, next) => {
        const errors = validationResult(request);
        if (!errors.isEmpty()) {
            const firstError = errors.array()[0].msg;
            return response.status(400).json({ error: firstError });
        }
        next();
    }
];