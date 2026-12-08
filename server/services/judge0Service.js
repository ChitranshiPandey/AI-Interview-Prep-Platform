import axios from 'axios';

const JUDGE0_URL = process.env.JUDGE0_URL || 'https://ce.judge0.com';

export const LANGUAGE_IDS = {
  javascript: 63,
  python: 71,
};

export const runCode = async (sourceCode, language, stdin) => {
  const languageId = LANGUAGE_IDS[language];

  const submissionRes = await axios.post(
    `${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`,
    {
      source_code: sourceCode,
      language_id: languageId,
      stdin: stdin || '',
    },
    {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000,
    }
  );

  const result = submissionRes.data;

  return {
    stdout: result.stdout ? result.stdout.trim() : '',
    stderr: result.stderr ? result.stderr.trim() : '',
    compileOutput: result.compile_output ? result.compile_output.trim() : '',
    status: result.status?.description || 'Unknown',
    time: result.time,
    memory: result.memory,
  };
};

export const generateCodingProblem = async (resumeText, targetRole) => {
  const prompt = `You are a technical interviewer creating a coding challenge. Based on the resume and target role below, generate ONE coding problem of medium difficulty that tests problem-solving and fundamentals (arrays, strings, loops, basic algorithms — NOT niche framework-specific trivia). The problem must be solvable by a program that reads input from stdin and prints output to stdout.

Target Role: ${targetRole}

Resume Text:
${resumeText.slice(0, 3000)}

Respond ONLY with valid JSON, no markdown, no code fences, no extra text, in exactly this shape:
{
  "title": "string",
  "description": "clear problem statement, 2-4 sentences",
  "inputFormat": "description of stdin format",
  "outputFormat": "description of expected stdout format",
  "sampleInput": "example stdin",
  "sampleOutput": "expected stdout for the sample input",
  "testCases": [
    {"input": "stdin string", "expectedOutput": "expected stdout string"},
    {"input": "stdin string", "expectedOutput": "expected stdout string"},
    {"input": "stdin string", "expectedOutput": "expected stdout string"}
  ],
  "starterCode": {
    "javascript": "starter code with stdin reading boilerplate already written, function body empty or with a TODO comment",
    "python": "starter code with stdin reading boilerplate already written, function body empty or with a TODO comment"
  }
}

For javascript starterCode, use this stdin pattern: const lines = require('fs').readFileSync('/dev/stdin', 'utf8').split('\\n');
For python starterCode, use: import sys; lines = sys.stdin.read().split('\\n')`;

  const response = await getGenAI().models.generateContent({
    model: 'gemini-flash-latest',
    contents: prompt,
  });

  const rawText = response.text.trim();
  const cleaned = rawText.replace(/```json|```/g, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error('Failed to parse AI response as JSON');
  }
};