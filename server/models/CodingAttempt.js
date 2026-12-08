import mongoose from 'mongoose';

const codingAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetRole: { type: String, required: true },
    problemTitle: { type: String, required: true },
    language: { type: String, required: true },
    code: { type: String, required: true },
    testResults: [
      {
        passed: Boolean,
        input: String,
        expectedOutput: String,
        actualOutput: String,
      },
    ],
    score: { type: Number, required: true },
    totalTests: { type: Number, required: true },
  },
  { timestamps: true }
);

const CodingAttempt = mongoose.model('CodingAttempt', codingAttemptSchema);

export default CodingAttempt;