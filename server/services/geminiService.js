import { getGroq } from '../config/groq.js';

const MODEL = 'openai/gpt-oss-120b';

const callGroq = async (prompt) => {
  const completion = await getGroq().chat.completions.create({
    messages: [{ role: 'user', content: prompt }],
    model: MODEL,
    temperature: 0.7,
  });

  const rawText = completion.choices[0].message.content.trim();
  return rawText.replace(/```json|```/g, '').trim();
};

export const generateInterviewQuestions = async (resumeText, targetRole) => {
  const prompt = `You are an experienced technical interviewer. Based on the resume text and target job role below, generate exactly 8 interview questions: 4 technical questions specific to the skills/projects mentioned in the resume, and 4 behavioral questions relevant to the target role.

Target Role: ${targetRole}

Resume Text:
${resumeText.slice(0, 6000)}

Respond ONLY with a valid JSON array, no markdown formatting, no code fences, no extra text. Each item must follow this exact shape:
{"question": "string", "type": "technical" or "behavioral", "difficulty": "easy" or "medium" or "hard"}`;

  const cleaned = await callGroq(prompt);

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error('Failed to parse AI response as JSON');
  }
};

export const generateMCQQuestions = async (resumeText, targetRole) => {
  const prompt = `You are a technical interviewer. Based on the resume text and target role below, generate exactly 5 multiple-choice questions testing the candidate's technical knowledge in the skills/technologies mentioned in their resume.

Target Role: ${targetRole}

Resume Text:
${resumeText.slice(0, 6000)}

Respond ONLY with a valid JSON array, no markdown formatting, no code fences, no extra text. Each item must follow this exact shape:
{"question": "string", "options": ["option A", "option B", "option C", "option D"], "correctAnswer": 0, "explanation": "brief one-sentence explanation of the correct answer"}

The correctAnswer field is the zero-based index (0-3) of the correct option in the options array.`;

  const cleaned = await callGroq(prompt);

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error('Failed to parse AI response as JSON');
  }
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

  const cleaned = await callGroq(prompt);

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error('Failed to parse AI response as JSON');
  }
};

export const evaluateBehavioralAnswer = async (question, answer) => {
  const prompt = `You are an interview coach evaluating a candidate's answer to a behavioral interview question.

Question: ${question}

Candidate's Answer: ${answer}

Evaluate this answer on a scale of 0-100 based on clarity, structure (ideally following the STAR method: Situation, Task, Action, Result), and relevance to the question. Then give one short, constructive, encouraging feedback sentence (max 25 words).

If the answer is empty, extremely short (under 10 words), or clearly not a real attempt, score it low (0-20) and say so honestly but kindly.

Respond ONLY with valid JSON, no markdown, no code fences, no extra text, in exactly this shape:
{"score": 75, "feedback": "one short sentence of constructive feedback"}`;

  const cleaned = await callGroq(prompt);

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error('Failed to parse AI response as JSON');
  }
};

export const evaluateVoiceAnswer = async (question, transcript) => {
  const prompt = `You are an interview coach evaluating a candidate's SPOKEN answer to an interview question, captured via speech-to-text transcription.

Question: ${question}

Transcribed Answer: ${transcript}

Evaluate this spoken answer on a scale of 0-100 based on clarity of thought, relevance to the question, and structure. Since this is a live spoken transcript, do NOT penalize for minor grammatical imperfections, filler words, or informal phrasing — focus on the substance and clarity of the answer's content. Then give one short, constructive, encouraging feedback sentence (max 25 words) as if coaching them on their verbal interview skills.

If the transcript is empty, extremely short (under 8 words), or seems like the recording failed, score it low (0-20) and say so honestly but kindly, suggesting they try recording again.

Respond ONLY with valid JSON, no markdown, no code fences, no extra text, in exactly this shape:
{"score": 75, "feedback": "one short sentence of constructive feedback"}`;

  const cleaned = await callGroq(prompt);

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    throw new Error('Failed to parse AI response as JSON');
  }
};