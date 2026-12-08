import User from '../models/User.js';
import McqAttempt from '../models/McqAttempt.js';
import { generateMCQQuestions } from '../services/geminiService.js';

export const generateMcq = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user.resumeText) {
      return res.status(400).json({ message: 'Please upload your resume first' });
    }
    if (!user.targetRole) {
      return res.status(400).json({ message: 'Please set a target role first' });
    }

    const questions = await generateMCQQuestions(user.resumeText, user.targetRole);

    res.status(200).json({ questions, targetRole: user.targetRole });
  } catch (error) {
    console.error('MCQ generation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const submitMcq = async (req, res) => {
  try {
    const { questions, targetRole } = req.body;

    if (!questions || !Array.isArray(questions)) {
      return res.status(400).json({ message: 'Invalid submission data' });
    }

    let score = 0;
    questions.forEach((q) => {
      if (q.selectedAnswer === q.correctAnswer) {
        score += 1;
      }
    });

    const attempt = await McqAttempt.create({
      user: req.userId,
      targetRole,
      questions,
      score,
      totalQuestions: questions.length,
    });

    res.status(201).json(attempt);
  } catch (error) {
    console.error('MCQ submission error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getMcqHistory = async (req, res) => {
  try {
    const attempts = await McqAttempt.find({ user: req.userId }).sort({ createdAt: -1 });
    res.status(200).json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};