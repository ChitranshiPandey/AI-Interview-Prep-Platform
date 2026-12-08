import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import McqQuiz from './pages/McqQuiz';
import CodingRound from './pages/CodingRound';
import Performance from './pages/Performance';
import BehavioralRound from './pages/BehavioralRound';
import VoiceInterview from './pages/VoiceInterview';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/mcq"
            element={
              <ProtectedRoute>
                <McqQuiz />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/coding"
            element={
              <ProtectedRoute>
                <CodingRound />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/behavioral"
            element={
              <ProtectedRoute>
                <BehavioralRound />
              </ProtectedRoute>
            }
          />
          <Route
            path="/interview/voice"
            element={
              <ProtectedRoute>
                <VoiceInterview />
              </ProtectedRoute>
            }
          />
          <Route
            path="/performance"
            element={
              <ProtectedRoute>
                <Performance />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;