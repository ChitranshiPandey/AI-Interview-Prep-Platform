import express from 'express';
import { generateProblem, runUserCode, submitCode, getCodingHistory } from '../controllers/codingController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/generate', protect, generateProblem);
router.post('/run', protect, runUserCode);
router.post('/submit', protect, submitCode);
router.get('/history', protect, getCodingHistory);

export default router;