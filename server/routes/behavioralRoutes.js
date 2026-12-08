import express from 'express';
import { submitBehavioral, getBehavioralHistory } from '../controllers/behavioralController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/submit', protect, submitBehavioral);
router.get('/history', protect, getBehavioralHistory);

export default router;