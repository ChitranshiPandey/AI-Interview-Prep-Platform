import BehavioralAttempt from '../models/BehavioralAttempt.js';
import { evaluateBehavioralAnswer } from '../services/geminiService.js';

export const submitBehavioral = async (req, res) => {
  try {
    const { targetRole, responses } = req.body;

    if (!targetRole || !responses || !Array.isArray(responses)) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const evaluatedResponses = [];
    for (const r of responses) {
      try {
        const evaluation = await evaluateBehavioralAnswer(r.question, r.answer);
        evaluatedResponses.push({
          question: r.question,
          answer: r.answer,
          score: evaluation.score,
          feedback: evaluation.feedback,
        });
      } catch (err) {
        evaluatedResponses.push({
          question: r.question,
          answer: r.answer,
          score: 0,
          feedback: 'Could not evaluate this answer automatically.',
        });
      }
    }

    const averageScore = Math.round(
      evaluatedResponses.reduce((sum, r) => sum + r.score, 0) / evaluatedResponses.length
    );

    const attempt = await BehavioralAttempt.create({
      user: req.userId,
      targetRole,
      responses: evaluatedResponses,
      averageScore,
    });

    res.status(201).json(attempt);
  } catch (error) {
    console.error('Behavioral submission error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getBehavioralHistory = async (req, res) => {
  try {
    const attempts = await BehavioralAttempt.find({ user: req.userId }).sort({ createdAt: -1 });
    res.status(200).json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};