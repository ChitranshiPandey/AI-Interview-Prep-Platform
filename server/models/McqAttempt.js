import mongoose from 'mongoose';

const mcqAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetRole: { type: String, required: true },
    questions: [
      {
        question: String,
        options: [String],
        correctAnswer: Number,
        explanation: String,
        selectedAnswer: Number,
      },
    ],
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
  },
  { timestamps: true }
);

const McqAttempt = mongoose.model('McqAttempt', mcqAttemptSchema);

export default McqAttempt;