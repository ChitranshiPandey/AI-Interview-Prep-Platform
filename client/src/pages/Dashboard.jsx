import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ResumeUpload from '../components/ResumeUpload';
import Navbar from '../components/Navbar';
import api from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [skills, setSkills] = useState([]);
  const [hasResume, setHasResume] = useState(false);
  const [targetRole, setTargetRole] = useState('');
  const [questions, setQuestions] = useState([]);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [mcqHistory, setMcqHistory] = useState([]);
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const resumeRes = await api.get('/resume');
        if (resumeRes.data.resumeSkills?.length > 0) {
          setSkills(resumeRes.data.resumeSkills);
          setHasResume(true);
        }
      } catch (err) {
        console.error('Could not fetch resume data', err);
      }

      try {
        const questionRes = await api.get('/questions/latest');
        if (questionRes.data?.questions?.length > 0) {
          setQuestions(questionRes.data.questions);
          setTargetRole(questionRes.data.targetRole);
        }
      } catch (err) {
        console.error('Could not fetch question data', err);
      }

      try {
        const historyRes = await api.get('/mcq/history');
        setMcqHistory(historyRes.data || []);
      } catch (err) {
        console.error('Could not fetch mcq history', err);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (location.state?.scrollTo) {
      setTimeout(() => {
        document.getElementById(location.state.scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [location.state]);

  const handleUploadSuccess = (extractedSkills) => {
    setSkills(extractedSkills);
    setHasResume(true);
  };

  const handleGenerate = async () => {
    if (!targetRole.trim()) {
      setGenError('Please enter a target role first');
      return;
    }
    setGenError('');
    setGenerating(true);
    try {
      const res = await api.post('/questions/generate', { targetRole });
      setQuestions(res.data.questions);
    } catch (err) {
      setGenError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setGenerating(false);
    }
  };

  const interviewsCompleted = mcqHistory.length;
  const avgConfidence =
    mcqHistory.length > 0
      ? Math.round(
          (mcqHistory.reduce((sum, a) => sum + a.score / a.totalQuestions, 0) /
            mcqHistory.length) *
            100
        )
      : null;

  return (
    <div className="min-h-screen bg-void">
      <Navbar />

      <div className="max-w-7xl mx-auto px-8 py-10">
        <div className="glass-card rounded-2xl p-10 mb-8 relative overflow-hidden">
          <div className="relative z-10 flex items-start justify-between gap-8">
            <div className="max-w-xl">
              <h1 className="font-display font-extrabold text-4xl text-chalk mb-2">
                Welcome, <span className="text-primary-light">{user?.name?.split(' ')[0]}!</span>
              </h1>
              <p className="text-slate font-body mb-8">
                Your AI-powered interview preparation journey starts here.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() =>
                    questions.length > 0
                      ? navigate('/interview/mcq')
                      : document.getElementById('target-role-input')?.focus()
                  }
                  className="gradient-primary text-white font-body font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
                >
                  Start Interview
                </button>
                <button
                  onClick={() => document.getElementById('resume-upload-section')?.scrollIntoView({ behavior: 'smooth' })}
                  className="glass-card text-chalk font-body font-semibold px-6 py-3 rounded-xl hover:bg-white/5 transition-colors"
                >
                  Upload Resume
                </button>
              </div>
            </div>
          </div>
        </div>

        <div id="stats-section" className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <StatCard label="Interviews Completed" value={interviewsCompleted} color="primary" />
          <StatCard label="Questions Generated" value={questions.length} color="blue" />
          <StatCard
            label="Average Confidence"
            value={avgConfidence !== null ? `${avgConfidence}%` : '—'}
            color="signal"
          />
          <StatCard label="Skills Detected" value={skills.length} color="warning" />
          <StatCard label="Practice Time" value="Coming soon" color="slate" small />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div id="resume-upload-section" className="glass-card rounded-2xl p-6">
            <h2 className="font-display font-bold text-xl text-chalk mb-4">Resume Analysis</h2>
            <ResumeUpload onUploadSuccess={handleUploadSuccess} hasExistingResume={hasResume} />

            {skills.length > 0 && (
              <div className="mt-6">
                <p className="font-body text-sm text-slate mb-3">
                  Detected Skills ({skills.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="font-mono text-xs bg-signal/10 text-signal border border-signal/30 rounded-full px-3 py-1"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div id="target-role-section" className="glass-card rounded-2xl p-6">
            <h2 className="font-display font-bold text-xl text-chalk mb-4">Set Your Target Role</h2>

            <div className="flex gap-3 mb-6">
              <input
                id="target-role-input"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="full stack developer"
                disabled={!hasResume}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-chalk font-body text-sm focus:outline-none focus:border-primary transition-colors disabled:opacity-40"
              />
              <button
                onClick={handleGenerate}
                disabled={generating || !hasResume}
                className="gradient-primary text-white font-body font-semibold text-sm px-5 py-2.5 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-40 whitespace-nowrap"
              >
                {generating ? 'Generating...' : 'Generate Questions'}
              </button>
            </div>

            {genError && <p className="text-alert text-sm font-body mb-4">{genError}</p>}
            {!hasResume && (
              <p className="text-slate text-sm font-body mb-4">
                Upload your resume first to unlock this step.
              </p>
            )}

            {questions.length > 0 && (
              <>
                <p className="font-body text-sm text-primary-light mb-3">Suggested Questions</p>
                <div className="space-y-2 mb-6">
                  {questions.slice(0, 4).map((q, idx) => (
                    <button
                      key={idx}
                      onClick={() => setExpandedQuestion(expandedQuestion === idx ? null : idx)}
                      className="w-full text-left bg-white/5 border border-white/8 rounded-xl px-4 py-3 flex items-start justify-between gap-3 hover:bg-white/8 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                              q.type === 'technical'
                                ? 'text-signal border-signal/30 bg-signal/10'
                                : 'text-warning border-warning/30 bg-warning/10'
                            }`}
                          >
                            {q.type}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-wider text-slate">
                            {q.difficulty}
                          </span>
                        </div>
                        <p
                          className={`font-body text-sm text-chalk ${
                            expandedQuestion === idx ? '' : 'truncate'
                          }`}
                        >
                          {q.question}
                        </p>
                      </div>
                      <span
                        className={`text-slate flex-shrink-0 transition-transform ${
                          expandedQuestion === idx ? 'rotate-90' : ''
                        }`}
                      >
                        →
                      </span>
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => navigate('/interview/mcq')}
                  className="w-full gradient-primary text-white font-body font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity"
                >
                  Start MCQ Round →
                </button>

                <button
                  onClick={() => navigate('/interview/coding')}
                  className="w-full mt-3 bg-white/10 text-chalk font-body font-semibold py-3 rounded-xl hover:bg-white/15 transition-colors"
                >
                  Start Coding Round →
                </button>

                <button
                  onClick={() => navigate('/interview/behavioral')}
                  className="w-full mt-3 bg-white/10 text-chalk font-body font-semibold py-3 rounded-xl hover:bg-white/15 transition-colors"
                >
                  Start Behavioral Round →
                </button>

                <button
                  onClick={() => navigate('/interview/voice')}
                  className="w-full mt-3 bg-white/10 text-chalk font-body font-semibold py-3 rounded-xl hover:bg-white/15 transition-colors"
                >
                  Start Voice Round →
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, color, small }) => {
  const colorMap = {
    primary: 'text-primary-light',
    blue: 'text-accent-blue',
    signal: 'text-signal',
    warning: 'text-warning',
    slate: 'text-slate',
  };

  return (
    <div className="glass-card rounded-xl p-4">
      <p className={`font-display font-bold ${small ? 'text-sm' : 'text-2xl'} ${colorMap[color]} mb-1`}>
        {value}
      </p>
      <p className="font-body text-xs text-slate">{label}</p>
    </div>
  );
};

export default Dashboard;