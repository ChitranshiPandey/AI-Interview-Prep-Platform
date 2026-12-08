import mongoose from 'mongoose';

const behavioralAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetRole: { type: String, required: true },
    responses: [
      {
        question: String,
        answer: String,
        score: Number,
        feedback: String,
      },
    ],
    averageScore: { type: Number, required: true },
  },
  { timestamps: true }
);

const BehavioralAttempt = mongoose.model('BehavioralAttempt', behavioralAttemptSchema);

export default BehavioralAttempt;