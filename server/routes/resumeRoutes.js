import express from 'express';
import { uploadResume, getResumeData } from '../controllers/resumeController.js';
import protect from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/upload', protect, upload.single('resume'), uploadResume);
router.get('/', protect, getResumeData);

export default router;