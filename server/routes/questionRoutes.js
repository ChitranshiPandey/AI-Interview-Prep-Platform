import express from 'express';
import { generateQuestions, getLatestQuestionSet } from '../controllers/questionController.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/generate', protect, generateQuestions);
router.get('/latest', protect, getLatestQuestionSet);

export default router;