import express from 'express';
import { logout, signup, login, updateProfile, checkAuth, getSettings, updateSettings } from '../controllers/auth.controller.js';
import { protectRoute } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get('/check', protectRoute, checkAuth);
router.put('/update-profile', protectRoute, updateProfile);
router.get('/settings', protectRoute, getSettings);
router.put('/settings', protectRoute, updateSettings);

export default router;