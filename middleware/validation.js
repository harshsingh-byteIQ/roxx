import { body, validationResult } from 'express-validator';

export const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array()
        });
    }
    next();
};

export const validatePhoneNumber = [
    body('phoneNumber')
        .isMobilePhone()
        .withMessage('Please provide a valid phone number'),
    handleValidationErrors
];

export const validateOTP = [
    body('otp')
        .isLength({ min: 6, max: 6 })
        .withMessage('OTP must be 6 digits')
        .isNumeric()
        .withMessage('OTP must contain only numbers'),
    handleValidationErrors
];

export const validateMPIN = [
    body('mpin')
        .isLength({ min: 4, max: 6 })
        .withMessage('MPIN must be between 4-6 digits')
        .isNumeric()
        .withMessage('MPIN must contain only numbers'),
    handleValidationErrors
];