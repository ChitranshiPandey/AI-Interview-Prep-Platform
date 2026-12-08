import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await api.get(`/auth/verify-email/${token}`);
        setStatus('success');
        setMessage(res.data.message);
      } catch (err) {
        setStatus('error');
        setMessage(err.response?.data?.message || 'Verification failed');
      }
    };
    verify();
  }, [token]);

  return (
    <div className="min-h-screen bg-void flex items-center justify-center px-4">
      <div className="w-full max-w-md glass-card rounded-2xl p-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center font-display font-bold text-sm">
            IS
          </div>
          <span className="font-display font-bold text-chalk text-lg">
            InterviewSaathi<span className="text-primary-light"> AI</span>
          </span>
        </div>

        {status === 'verifying' && (
          <p className="font-mono text-slate text-sm tracking-widest uppercase animate-pulse">
            Verifying your email...
          </p>
        )}

        {status === 'success' && (
          <>
            <p className="text-signal font-display font-bold text-xl mb-2">✓ Verified</p>
            <p className="text-slate font-body mb-6">{message}</p>
            <Link
              to="/login"
              className="inline-block gradient-primary text-white font-body font-semibold px-6 py-3 rounded-xl hover:opacity-90 transition-opacity"
            >
              Go to Login
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <p className="text-alert font-display font-bold text-xl mb-2">Verification Failed</p>
            <p className="text-slate font-body mb-6">{message}</p>
            <Link to="/signup" className="text-primary-light font-body hover:underline">
              Back to Sign up
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default VerifyEmail;