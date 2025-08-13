const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/signup', authController.Signup);
router.post('/login', authController.Login);
router.post('/verifyotp', authController.verifyOtp);
router.post('/fogetpassword', authController.forgetPassword);
router.put('/verifypasswordotp', authController.verifyPasswordOtp);
router.get('/profile', authMiddleware.authenticateToken, authMiddleware.authorizeRole('user', 'admin'), authController.profile)

module.exports = router;