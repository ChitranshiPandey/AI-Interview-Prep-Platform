import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import Navbar from '../components/Navbar';
import api from '../services/api';

const Performance = () => {
  const [mcqHistory, setMcqHistory] = useState([]);
  const [codingHistory, setCodingHistory] = useState([]);
  const [behavioralHistory, setBehavioralHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [mcqRes, codingRes, behavioralRes] = await Promise.all([
          api.get('/mcq/history'),
          api.get('/coding/history'),
          api.get('/behavioral/history'),
        ]);
        setMcqHistory(mcqRes.data || []);
        setCodingHistory(codingRes.data || []);
        setBehavioralHistory(behavioralRes.data || []);
      } catch (err) {
        console.error('Could not fetch performance data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  const allAttempts = [
    ...mcqHistory.map((a) => ({
      date: new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      timestamp: new Date(a.createdAt).getTime(),
      type: 'MCQ',
      percentage: Math.round((a.score / a.totalQuestions) * 100),
      role: a.targetRole,
    })),
    ...codingHistory.map((a) => ({
      date: new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      timestamp: new Date(a.createdAt).getTime(),
      type: 'Coding',
      percentage: Math.round((a.score / a.totalTests) * 100),
      role: a.targetRole,
    })),
    ...behavioralHistory.map((a) => ({
      date: new Date(a.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      timestamp: new Date(a.createdAt).getTime(),
      type: 'Behavioral',
      percentage: a.averageScore,
      role: a.targetRole,
    })),
  ].sort((a, b) => a.timestamp - b.timestamp);

  const totalAttempts = mcqHistory.length + codingHistory.length + behavioralHistory.length;

  const avgMcq =
    mcqHistory.length > 0
      ? Math.round(
          (mcqHistory.reduce((sum, a) => sum + a.score / a.totalQuestions, 0) / mcqHistory.length) * 100
        )
      : null;
  const avgCoding =
    codingHistory.length > 0
      ? Math.round(
          (codingHistory.reduce((sum, a) => sum + a.score / a.totalTests, 0) / codingHistory.length) * 100
        )
      : null;
  const avgBehavioral =
    behavioralHistory.length > 0
      ? Math.round(
          behavioralHistory.reduce((sum, a) => sum + a.averageScore, 0) / behavioralHistory.length
        )
      : null;

  const overallScores = [avgMcq, avgCoding, avgBehavioral].filter((v) => v !== null);
  const overallConfidence =
    overallScores.length > 0
      ? Math.round(overallScores.reduce((sum, v) => sum + v, 0) / overallScores.length)
      : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-void flex items-center justify-center">
        <p className="font-mono text-slate text-sm tracking-widest uppercase animate-pulse">
          Loading your performance...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <div className="max-w-6xl mx-auto px-8 py-10">
        <h1 className="font-display font-extrabold text-3xl text-chalk mb-1">Performance</h1>
        <p className="text-slate font-body mb-8">Track your progress across every round.</p>

        {overallConfidence !== null && (
          <div className="glass-card rounded-2xl p-8 mb-8 text-center">
            <p className="font-mono text-xs text-slate uppercase tracking-widest mb-2">
              Overall Readiness
            </p>
            <p className="font-display font-extrabold text-6xl text-primary-light">
              {overallConfidence}%
            </p>
            <p className="text-slate font-body text-sm mt-2">
              averaged across MCQ, Coding, and Behavioral rounds
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card rounded-xl p-5">
            <p className="font-display font-bold text-2xl text-primary-light mb-1">
              {totalAttempts}
            </p>
            <p className="font-body text-xs text-slate">Total Attempts</p>
          </div>
          <div className="glass-card rounded-xl p-5">
            <p className="font-display font-bold text-2xl text-signal mb-1">
              {avgMcq !== null ? `${avgMcq}%` : '—'}
            </p>
            <p className="font-body text-xs text-slate">Avg MCQ Score</p>
          </div>
          <div className="glass-card rounded-xl p-5">
            <p className="font-display font-bold text-2xl text-accent-blue mb-1">
              {avgCoding !== null ? `${avgCoding}%` : '—'}
            </p>
            <p className="font-body text-xs text-slate">Avg Coding Score</p>
          </div>
          <div className="glass-card rounded-xl p-5">
            <p className="font-display font-bold text-2xl text-warning mb-1">
              {avgBehavioral !== null ? `${avgBehavioral}%` : '—'}
            </p>
            <p className="font-body text-xs text-slate">Avg Behavioral Score</p>
          </div>
        </div>

        {allAttempts.length > 0 ? (
          <div className="glass-card rounded-2xl p-6 mb-8">
            <h2 className="font-display font-bold text-lg text-chalk mb-6">Score Trend</h2>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={allAttempts}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#9691AC" fontSize={12} />
                <YAxis stroke="#9691AC" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14131F',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '8px',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '13px',
                  }}
                  labelStyle={{ color: '#F5F3FF' }}
                />
                <Line
                  type="monotone"
                  dataKey="percentage"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  dot={{ fill: '#A78BFA', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="glass-card rounded-2xl p-10 mb-8 text-center">
            <p className="text-slate font-body">
              No attempts yet — complete a round to see your trend here.
            </p>
          </div>
        )}

        <div className="glass-card rounded-2xl p-6">
          <h2 className="font-display font-bold text-lg text-chalk mb-4">Recent Attempts</h2>
          {allAttempts.length === 0 && (
            <p className="text-slate font-body text-sm">Nothing here yet.</p>
          )}
          <div className="space-y-2">
            {[...allAttempts].reverse().map((a, idx) => {
              const colorMap = {
                MCQ: 'text-signal border-signal/30 bg-signal/10',
                Coding: 'text-accent-blue border-accent-blue/30 bg-accent-blue/10',
                Behavioral: 'text-warning border-warning/30 bg-warning/10',
              };
              return (
                <div
                  key={idx}
                  className="bg-white/5 border border-white/8 rounded-xl px-4 py-3 flex items-center justify-between"
                >
                  <div>
                    <span
                      className={`font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full border mr-3 ${colorMap[a.type]}`}
                    >
                      {a.type}
                    </span>
                    <span className="font-body text-sm text-chalk">{a.role}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-xs text-slate">{a.date}</span>
                    <span className="font-display font-bold text-chalk">{a.percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Performance;