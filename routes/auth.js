const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');

router.post('/signup', authController.Signup);
router.post('/login', authController.Login);
router.post('/verifyotp', authController.verifyOtp);
router.post('/fogetpassword', authController.forgetPassword);
router.put('/verifypasswordotp', authController.verifyPasswordOtp);

module.exports = router;