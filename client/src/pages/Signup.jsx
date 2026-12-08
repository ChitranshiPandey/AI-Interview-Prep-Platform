import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/signup', form);
      login(res.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4 relative overflow-hidden">
      <div className="w-96 h-96 rounded-full gradient-primary opacity-10 blur-3xl absolute -top-20 -right-20" />
      <div className="w-96 h-96 rounded-full bg-accent-blue opacity-10 blur-3xl absolute -bottom-20 -left-20" />

      <div className="w-full max-w-md relative z-10">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center font-display font-bold text-sm">
            IS
          </div>
          <span className="font-display font-bold text-chalk text-lg">
            InterviewSaathi<span className="text-primary-light"> AI</span>
          </span>
        </div>

        <div className="glass-card rounded-2xl p-8">
          <div className="mb-8 text-center">
            <h1 className="font-display font-extrabold text-3xl text-chalk mb-1">
              Create your account
            </h1>
            <p className="text-slate font-body text-sm">
              Start prepping smarter with AI.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-slate mb-1.5 font-body">Name</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-chalk font-body text-sm focus:outline-none focus:border-primary transition-colors"
                placeholder="Chitranshi Pandey"
              />
            </div>

            <div>
              <label className="block text-sm text-slate mb-1.5 font-body">Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-chalk font-body text-sm focus:outline-none focus:border-primary transition-colors"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm text-slate mb-1.5 font-body">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={6}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-chalk font-body text-sm focus:outline-none focus:border-primary transition-colors"
                placeholder="At least 6 characters"
              />
            </div>

            {error && <p className="text-alert text-sm font-body">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full gradient-primary text-white font-body font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="text-center text-slate mt-6 font-body text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-light hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;