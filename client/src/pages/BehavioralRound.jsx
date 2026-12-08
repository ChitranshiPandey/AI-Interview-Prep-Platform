import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const BehavioralRound = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [targetRole, setTargetRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.get('/questions/latest');
        const behavioral = (res.data?.questions || []).filter((q) => q.type === 'behavioral');
        if (behavioral.length === 0) {
          setError('No behavioral questions found. Generate questions from the dashboard first.');
        } else {
          setQuestions(behavioral);
          setTargetRole(res.data.targetRole);
        }
      } catch (err) {
        setError('Could not load questions. Generate questions from the dashboard first.');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  const handleNext = () => {
    const updatedAnswers = [...answers, currentAnswer];
    setAnswers(updatedAnswers);
    setCurrentAnswer('');

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      handleSubmit(updatedAnswers);
    }
  };

 const handleSubmit = async (finalAnswers) => {
  setSubmitting(true);
  try {
    const responses = questions.map((q, idx) => ({
      question: q.question,
      answer: finalAnswers[idx] || '',
    }));
    const res = await api.post('/behavioral/submit', { targetRole, responses });
    setResult(res.data);
    setDone(true);
  } catch (err) {
    setError('Submission failed. Please try again.');
  } finally {
    setSubmitting(false);
  }
};

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <p className="font-mono text-slate text-sm tracking-widest uppercase animate-pulse">
          Loading behavioral round...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-void flex flex-col items-center justify-center px-4">
        <p className="text-alert font-body mb-4 text-center max-w-md">{error}</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="text-primary-light font-body hover:underline"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-void">
        <Navbar />
        <div className="max-w-2xl mx-auto px-8 py-12">
          <span className="font-mono text-xs text-primary-light tracking-widest uppercase">
            Round 03 — Complete
          </span>
         <div className="glass-card rounded-2xl p-8 mt-3 mb-8 text-center">
  <h1 className="font-display font-extrabold text-5xl text-chalk mb-1">
    {result?.averageScore}%
  </h1>
  <p className="text-slate font-body">average score across {questions.length} answers</p>
</div>

<div className="space-y-3">
  {result?.responses.map((r, idx) => (
    <div key={idx} className="glass-card rounded-xl p-4">
      <p className="font-body text-chalk mb-2">{r.question}</p>
      <p className="font-body text-sm text-slate italic mb-3">"{r.answer}"</p>
      <div className="flex items-center gap-2 mb-1">
        <span className="font-display font-bold text-primary-light">{r.score}%</span>
      </div>
      <p className="font-body text-sm text-signal">{r.feedback}</p>
    </div>
  ))}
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
        <span className="font-mono text-xs text-primary-light tracking-widest uppercase">
          Round 03 — Behavioral &nbsp;·&nbsp; Question {currentIndex + 1} of {questions.length}
        </span>

        <div className="glass-card rounded-2xl p-8 mt-4">
          <h2 className="font-display font-bold text-2xl text-chalk mb-6">
            {currentQuestion.question}
          </h2>

          <textarea
            value={currentAnswer}
            onChange={(e) => setCurrentAnswer(e.target.value)}
            placeholder="Type your answer here. Try structuring it with the STAR method — Situation, Task, Action, Result."
            className="w-full min-h-[200px] bg-white/5 border border-white/10 rounded-xl p-4 font-body text-sm text-chalk focus:outline-none focus:border-primary resize-none"
          />

          <button
            onClick={handleNext}
            disabled={submitting || !currentAnswer.trim()}
            className="mt-6 gradient-primary text-white font-body font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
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

export default BehavioralRound;