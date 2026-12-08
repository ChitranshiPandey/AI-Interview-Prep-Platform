import User from '../models/User.js';
import CodingAttempt from '../models/CodingAttempt.js';
import { generateCodingProblem } from '../services/geminiService.js';
import { runCode } from '../services/judge0Service.js';

export const generateProblem = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user.resumeText) {
      return res.status(400).json({ message: 'Please upload your resume first' });
    }
    if (!user.targetRole) {
      return res.status(400).json({ message: 'Please set a target role first' });
    }

    const problem = await generateCodingProblem(user.resumeText, user.targetRole);
    res.status(200).json({ problem, targetRole: user.targetRole });
  } catch (error) {
    console.error('Coding problem generation error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const runUserCode = async (req, res) => {
  try {
    const { code, language, stdin } = req.body;

    if (!code || !language) {
      return res.status(400).json({ message: 'Code and language are required' });
    }

    const result = await runCode(code, language, stdin);
    res.status(200).json(result);
  } catch (error) {
    console.error('Code run error:', error);
    res.status(500).json({ message: 'Could not execute code', error: error.message });
  }
};

export const submitCode = async (req, res) => {
  try {
    const { code, language, targetRole, problemTitle, testCases } = req.body;

    if (!code || !language || !testCases) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const testResults = [];
    for (const testCase of testCases) {
      try {
        const result = await runCode(code, language, testCase.input);
        const passed = result.stdout.trim() === testCase.expectedOutput.trim();
        testResults.push({
          passed,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: result.stdout || result.stderr || result.compileOutput || '(no output)',
        });
      } catch (err) {
        testResults.push({
          passed: false,
          input: testCase.input,
          expectedOutput: testCase.expectedOutput,
          actualOutput: 'Execution failed',
        });
      }
    }

    const score = testResults.filter((r) => r.passed).length;

    const attempt = await CodingAttempt.create({
      user: req.userId,
      targetRole,
      problemTitle,
      language,
      code,
      testResults,
      score,
      totalTests: testCases.length,
    });

    res.status(201).json(attempt);
  } catch (error) {
    console.error('Code submission error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getCodingHistory = async (req, res) => {
  try {
    const attempts = await CodingAttempt.find({ user: req.userId }).sort({ createdAt: -1 });
    res.status(200).json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};