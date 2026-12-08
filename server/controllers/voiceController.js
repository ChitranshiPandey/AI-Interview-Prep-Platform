import VoiceAttempt from '../models/VoiceAttempt.js';
import { evaluateVoiceAnswer } from '../services/geminiService.js';

const FILLER_WORDS = ['um', 'uh', 'umm', 'uhh', 'like', 'you know', 'actually', 'basically'];

const countFillerWords = (transcript) => {
  const lower = transcript.toLowerCase();
  return FILLER_WORDS.reduce((count, word) => {
    const regex = new RegExp(`\\b${word}\\b`, 'g');
    const matches = lower.match(regex);
    return count + (matches ? matches.length : 0);
  }, 0);
};

export const submitVoice = async (req, res) => {
  try {
    const { targetRole, responses } = req.body;

    if (!targetRole || !responses || !Array.isArray(responses)) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const evaluatedResponses = [];
    for (const r of responses) {
      const fillerWordCount = countFillerWords(r.transcript || '');
      try {
        const evaluation = await evaluateVoiceAnswer(r.question, r.transcript);
        evaluatedResponses.push({
          question: r.question,
          transcript: r.transcript,
          score: evaluation.score,
          feedback: evaluation.feedback,
          fillerWordCount,
        });
      } catch (err) {
        evaluatedResponses.push({
          question: r.question,
          transcript: r.transcript,
          score: 0,
          feedback: 'Could not evaluate this answer automatically.',
          fillerWordCount,
        });
      }
    }

    const averageScore = Math.round(
      evaluatedResponses.reduce((sum, r) => sum + r.score, 0) / evaluatedResponses.length
    );

    const attempt = await VoiceAttempt.create({
      user: req.userId,
      targetRole,
      responses: evaluatedResponses,
      averageScore,
    });

    res.status(201).json(attempt);
  } catch (error) {
    console.error('Voice submission error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getVoiceHistory = async (req, res) => {
  try {
    const attempts = await VoiceAttempt.find({ user: req.userId }).sort({ createdAt: -1 });
    res.status(200).json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};