import express from 'express';
import { generateMcq, submitMcq, getMcqHistory } from '../controllers/mcqController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/generate', protect, generateMcq);
router.post('/submit', protect, submitMcq);
router.get('/history', protect, getMcqHistory);

export default router;