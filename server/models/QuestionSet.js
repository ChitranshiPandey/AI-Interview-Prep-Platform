import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: { type: String, enum: ['technical', 'behavioral'], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
});

const questionSetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    targetRole: { type: String, required: true },
    questions: [questionSchema],
  },
  { timestamps: true }
);

const QuestionSet = mongoose.model('QuestionSet', questionSetSchema);

export default QuestionSet;