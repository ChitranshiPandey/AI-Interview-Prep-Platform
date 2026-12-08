import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const QUESTION_TIME = 45;

const McqQuiz = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [targetRole, setTargetRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.post('/mcq/generate');
        setQuestions(res.data.questions);
        setTargetRole(res.data.targetRole);
        setSelectedAnswers(new Array(res.data.questions.length).fill(null));
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load questions');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  useEffect(() => {
    if (loading || result || questions.length === 0) return;
    if (timeLeft === 0) {
      handleNext();
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, loading, result, questions]);

  const handleSelect = (optionIndex) => {
    const updated = [...selectedAnswers];
    updated[currentIndex] = optionIndex;
    setSelectedAnswers(updated);
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setTimeLeft(QUESTION_TIME);
    } else {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const payload = {
      targetRole,
      questions: questions.map((q, idx) => ({
        ...q,
        selectedAnswer: selectedAnswers[idx],
      })),
    };
    try {
      const res = await api.post('/mcq/submit', payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <p className="font-mono text-slate text-sm tracking-widest uppercase animate-pulse">
          Preparing your round...
        </p>
      </div>
    );
  }

  if (error && questions.length === 0) {
    return (
      <div className="min-h-screen bg-void flex flex-col items-center justify-center px-4">
        <p className="text-alert font-body mb-4">{error}</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="text-primary-light font-body hover:underline"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  if (result) {
    const percentage = Math.round((result.score / result.totalQuestions) * 100);
    return (
      <div className="min-h-screen bg-void">
        <Navbar />
        <div className="max-w-2xl mx-auto px-8 py-12">
          <span className="font-mono text-xs text-primary-light tracking-widest uppercase">
            Round 01 — Results
          </span>
          <div className="glass-card rounded-2xl p-8 mt-3 mb-8 text-center">
            <h1 className="font-display font-extrabold text-5xl text-chalk mb-1">
              {result.score} / {result.totalQuestions}
            </h1>
            <p className="text-slate font-body">
              {percentage}% correct — here's how you did.
            </p>
          </div>

          <div className="space-y-3">
            {result.questions.map((q, idx) => {
              const isCorrect = q.selectedAnswer === q.correctAnswer;
              return (
                <div
                  key={idx}
                  className={`glass-card rounded-xl p-4 border ${
                    isCorrect ? 'border-signal/30' : 'border-alert/30'
                  }`}
                >
                  <p className="font-body text-chalk mb-2">{q.question}</p>
                  <p
                    className={`font-mono text-xs uppercase tracking-wider ${
                      isCorrect ? 'text-signal' : 'text-alert'
                    }`}
                  >
                    {isCorrect ? 'Correct' : 'Incorrect'} — your answer:{' '}
                    {q.selectedAnswer !== null ? q.options[q.selectedAnswer] : 'Skipped'}
                  </p>
                  {!isCorrect && (
                    <p className="font-mono text-xs text-slate mt-1">
                      Correct answer: {q.options[q.correctAnswer]}
                    </p>
                  )}
                  <p className="text-slate font-body text-sm mt-2">{q.explanation}</p>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="mt-10 gradient-primary text-white font-body font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <div className="max-w-2xl mx-auto px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <span className="font-mono text-xs text-primary-light tracking-widest uppercase">
            Round 01 — MCQ &nbsp;·&nbsp; Question {currentIndex + 1} of {questions.length}
          </span>
          <span
            className={`font-mono text-sm ${timeLeft <= 10 ? 'text-alert' : 'text-slate'}`}
          >
            {timeLeft}s
          </span>
        </div>

        <div className="glass-card rounded-2xl p-8">
          <h2 className="font-display font-bold text-2xl text-chalk mb-8">
            {currentQuestion.question}
          </h2>

          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => (
              <button
                key={idx}
                onClick={() => handleSelect(idx)}
                className={`w-full text-left font-body px-4 py-3 rounded-xl border transition-colors ${
                  selectedAnswers[currentIndex] === idx
                    ? 'border-primary bg-primary/10 text-chalk'
                    : 'border-white/10 bg-white/5 text-chalk hover:border-white/20'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <button
            onClick={handleNext}
            disabled={submitting}
            className="mt-8 gradient-primary text-white font-body font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting
              ? 'Submitting...'
              : currentIndex < questions.length - 1
              ? 'Next question'
              : 'Finish round'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default McqQuiz;