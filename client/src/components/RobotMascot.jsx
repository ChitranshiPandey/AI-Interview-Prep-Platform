const RobotMascot = () => {
  return (
    <div className="relative w-52 h-52 flex items-center justify-center">
      <div className="w-44 h-44 rounded-full gradient-primary opacity-20 blur-3xl absolute" />

      <svg
        viewBox="0 0 200 200"
        className="w-44 h-44 relative animate-float"
        style={{ filter: 'drop-shadow(0 8px 24px rgba(139, 92, 246, 0.35))' }}
      >
        <defs>
          <linearGradient id="headGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2D2B45" />
            <stop offset="100%" stopColor="#1A1826" />
          </linearGradient>
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#4C3A9E" />
          </linearGradient>
          <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#C4B5FD" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </radialGradient>
        </defs>

        <circle cx="46" cy="95" r="14" fill="#3B82F6" opacity="0.9" />
        <circle cx="46" cy="95" r="7" fill="#0B0B14" />
        <circle cx="154" cy="95" r="14" fill="#3B82F6" opacity="0.9" />
        <circle cx="154" cy="95" r="7" fill="#0B0B14" />

        <rect x="90" y="20" width="4" height="16" rx="2" fill="#8B5CF6" />
        <circle cx="92" cy="16" r="6" fill="#A78BFA" />

        <rect x="55" y="35" width="90" height="80" rx="30" fill="url(#headGrad)" stroke="#8B5CF6" strokeOpacity="0.4" strokeWidth="1.5" />

        <ellipse cx="82" cy="72" rx="9" ry="12" fill="url(#eyeGlow)" />
        <ellipse cx="118" cy="72" rx="9" ry="12" fill="url(#eyeGlow)" />

        <rect x="70" y="118" width="60" height="55" rx="18" fill="url(#bodyGrad)" />
        <circle cx="100" cy="145" r="10" fill="#0B0B14" opacity="0.5" />
        <circle cx="100" cy="145" r="5" fill="#C4B5FD" />
      </svg>
    </div>
  );
};

export default RobotMascot;