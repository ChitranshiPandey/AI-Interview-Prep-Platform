import express from 'express';
import { submitVoice, getVoiceHistory } from '../controllers/voiceController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/submit', protect, submitVoice);
router.get('/history', protect, getVoiceHistory);

export default router;