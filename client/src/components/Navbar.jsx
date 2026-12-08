import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const initial = user?.name?.charAt(0)?.toUpperCase() || 'U';

  const goToSection = (sectionId) => {
    if (location.pathname === '/dashboard') {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/dashboard', { state: { scrollTo: sectionId } });
    }
  };

  const goToDashboard = () => {
    if (location.pathname === '/dashboard') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <nav className="border-b border-white/8 bg-void/80 backdrop-blur-md sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-8 py-4 flex items-center justify-between">
        <button onClick={goToDashboard} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center font-display font-bold text-sm">
            IS
          </div>
          <div>
            <span className="font-display font-bold text-chalk text-lg">
              InterviewSaathi
            </span>
            <span className="font-display font-bold text-primary-light text-lg ml-1">
              AI
            </span>
          </div>
        </button>

        <div className="hidden md:flex items-center gap-8">
          <button
            onClick={goToDashboard}
            className={`font-body text-sm transition-colors ${
              location.pathname === '/dashboard' ? 'text-primary-light font-medium' : 'text-slate hover:text-chalk'
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => goToSection('stats-section')}
            className="font-body text-sm text-slate hover:text-chalk transition-colors"
          >
            Interviews
          </button>
          <button
            onClick={() => goToSection('target-role-section')}
            className="font-body text-sm text-slate hover:text-chalk transition-colors"
          >
            Questions
          </button>
          <button
            onClick={() => navigate('/performance')}
            className={`font-body text-sm transition-colors ${
              location.pathname === '/performance' ? 'text-primary-light font-medium' : 'text-slate hover:text-chalk'
            }`}
          >
            Performance
          </button>
          <button
            onClick={() => goToSection('resume-upload-section')}
            className="font-body text-sm text-slate hover:text-chalk transition-colors"
          >
            Resume
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full gradient-primary flex items-center justify-center font-body text-xs font-semibold">
            {initial}
          </div>
          <button
            onClick={logout}
            className="font-body text-sm text-slate hover:text-alert transition-colors"
          >
            Log out
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;