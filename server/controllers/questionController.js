import User from '../models/User.js';
import QuestionSet from '../models/QuestionSet.js';
import { generateInterviewQuestions } from '../services/geminiService.js';

export const generateQuestions = async (req, res) => {
  try {
    const { targetRole } = req.body;

    if (!targetRole) {
      return res.status(400).json({ message: 'Target role is required' });
    }

    const user = await User.findById(req.userId);

    if (!user.resumeText) {
      return res.status(400).json({ message: 'Please upload your resume first' });
    }

    const questions = await generateInterviewQuestions(user.resumeText, targetRole);

    const questionSet = await QuestionSet.create({
      user: req.userId,
      targetRole,
      questions,
    });

    user.targetRole = targetRole;
    await user.save();

    res.status(201).json(questionSet);
  } catch (error) {
    console.error('Question generation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getLatestQuestionSet = async (req, res) => {
  try {
    const questionSet = await QuestionSet.findOne({ user: req.userId }).sort({ createdAt: -1 });
    res.status(200).json(questionSet);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};