import express from 'express';
import authController from '../controllers/authController.js';
import { multerMiddleware } from '../config/cloudinaryConfig.js'
import { authMiddleware } from '../middleware/authMiddleware.js';


const router = express.Router();

router.post('/send-otp', authController.sendOtp);
router.post('/verify-otp', authController.verifyOtp);
router.post('/logout', authController.logout);


//protected route
router.put('/update-profile', authMiddleware, multerMiddleware, authController.updateProfile)
router.get('/check-auth', authMiddleware, authController.checkAuthenticated)

export default router;