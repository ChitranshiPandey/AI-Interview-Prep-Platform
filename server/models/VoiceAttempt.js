import mongoose from 'mongoose';

const voiceAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetRole: { type: String, required: true },
    responses: [
      {
        question: String,
        transcript: String,
        score: Number,
        feedback: String,
        fillerWordCount: Number,
      },
    ],
    averageScore: { type: Number, required: true },
  },
  { timestamps: true }
);

const VoiceAttempt = mongoose.model('VoiceAttempt', voiceAttemptSchema);

export default VoiceAttempt;