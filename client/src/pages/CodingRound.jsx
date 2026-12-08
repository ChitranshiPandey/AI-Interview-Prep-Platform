import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const CodingRound = () => {
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [targetRole, setTargetRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [running, setRunning] = useState(false);
  const [runOutput, setRunOutput] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const res = await api.post('/coding/generate');
        setProblem(res.data.problem);
        setTargetRole(res.data.targetRole);
        setCode(res.data.problem.starterCode[language] || '');
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load problem');
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
  }, []);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(problem.starterCode[lang] || '');
    setRunOutput(null);
  };

  const handleRun = async () => {
    setRunning(true);
    setRunOutput(null);
    try {
      const res = await api.post('/coding/run', {
        code,
        language,
        stdin: problem.sampleInput,
      });
      setRunOutput(res.data);
    } catch (err) {
      setRunOutput({ stderr: err.response?.data?.message || 'Run failed' });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await api.post('/coding/submit', {
        code,
        language,
        targetRole,
        problemTitle: problem.title,
        testCases: problem.testCases,
      });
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
          Generating your coding problem...
        </p>
      </div>
    );
  }

  if (error && !problem) {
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
    return (
      <div className="min-h-screen bg-void">
        <Navbar />
        <div className="max-w-3xl mx-auto px-8 py-12">
          <span className="font-mono text-xs text-primary-light tracking-widest uppercase">
            Round 02 — Results
          </span>
          <div className="glass-card rounded-2xl p-8 mt-3 mb-8 text-center">
            <h1 className="font-display font-extrabold text-5xl text-chalk mb-1">
              {result.score} / {result.totalTests}
            </h1>
            <p className="text-slate font-body">test cases passed</p>
          </div>

          <div className="space-y-3">
            {result.testResults.map((t, idx) => (
              <div
                key={idx}
                className={`glass-card rounded-xl p-4 border ${
                  t.passed ? 'border-signal/30' : 'border-alert/30'
                }`}
              >
                <p
                  className={`font-mono text-xs uppercase tracking-wider mb-2 ${
                    t.passed ? 'text-signal' : 'text-alert'
                  }`}
                >
                  Test case {idx + 1} — {t.passed ? 'Passed' : 'Failed'}
                </p>
                <p className="font-mono text-xs text-slate">Input: {t.input || '(none)'}</p>
                <p className="font-mono text-xs text-slate">Expected: {t.expectedOutput}</p>
                <p className="font-mono text-xs text-slate">Got: {t.actualOutput}</p>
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

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <div className="max-w-6xl mx-auto px-8 py-10">
        <span className="font-mono text-xs text-primary-light tracking-widest uppercase">
          Round 02 — Coding
        </span>
        <h1 className="font-display font-bold text-3xl text-chalk mt-2 mb-8">
          {problem.title}
        </h1>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="glass-card rounded-2xl p-6">
            <p className="font-body text-chalk mb-4">{problem.description}</p>

            <p className="font-mono text-[10px] text-slate uppercase tracking-wider mb-1">
              Input Format
            </p>
            <p className="font-body text-sm text-slate mb-4">{problem.inputFormat}</p>

            <p className="font-mono text-[10px] text-slate uppercase tracking-wider mb-1">
              Output Format
            </p>
            <p className="font-body text-sm text-slate mb-4">{problem.outputFormat}</p>

            <div className="bg-white/5 rounded-xl p-4 font-mono text-xs text-chalk">
              <p className="text-slate mb-1">Sample Input:</p>
              <pre className="whitespace-pre-wrap mb-3">{problem.sampleInput}</pre>
              <p className="text-slate mb-1">Sample Output:</p>
              <pre className="whitespace-pre-wrap">{problem.sampleOutput}</pre>
            </div>

            {runOutput && (
              <div className="mt-4 bg-white/5 rounded-xl p-4 font-mono text-xs">
                <p className="text-slate mb-1">Output:</p>
                <pre className="whitespace-pre-wrap text-chalk mb-2">
                  {runOutput.stdout || '(no output)'}
                </pre>
                {runOutput.stderr && (
                  <>
                    <p className="text-alert mb-1">Error:</p>
                    <pre className="whitespace-pre-wrap text-alert">{runOutput.stderr}</pre>
                  </>
                )}
                {runOutput.compileOutput && (
                  <>
                    <p className="text-alert mb-1">Compile Error:</p>
                    <pre className="whitespace-pre-wrap text-alert">{runOutput.compileOutput}</pre>
                  </>
                )}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6 flex flex-col">
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => handleLanguageChange('javascript')}
                className={`font-mono text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  language === 'javascript'
                    ? 'border-primary bg-primary/10 text-primary-light'
                    : 'border-white/10 text-slate'
                }`}
              >
                JavaScript
              </button>
              <button
                onClick={() => handleLanguageChange('python')}
                className={`font-mono text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                  language === 'python'
                    ? 'border-primary bg-primary/10 text-primary-light'
                    : 'border-white/10 text-slate'
                }`}
              >
                Python
              </button>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              className="flex-1 min-h-[320px] bg-white/5 border border-white/10 rounded-xl p-4 font-mono text-sm text-chalk focus:outline-none focus:border-primary resize-none"
            />

            <div className="flex gap-3 mt-4">
              <button
                onClick={handleRun}
                disabled={running}
                className="flex-1 bg-white/10 text-chalk font-body font-semibold py-3 rounded-xl hover:bg-white/15 transition-colors disabled:opacity-50"
              >
                {running ? 'Running...' : 'Run'}
              </button>
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 gradient-primary text-white font-body font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {submitting ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodingRound;