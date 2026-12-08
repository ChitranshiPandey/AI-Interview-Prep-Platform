import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

const VoiceInterview = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [targetRole, setTargetRole] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [transcripts, setTranscripts] = useState([]);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await api.get('/questions/latest');
        const all = res.data?.questions || [];
        if (all.length === 0) {
          setError('No questions found. Generate questions from the dashboard first.');
        } else {
          setQuestions(all.slice(0, 4));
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

  useEffect(() => {
    if (!SpeechRecognitionAPI) return;
    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += piece + ' ';
        } else {
          interim += piece;
        }
      }
      if (final) {
        setFinalTranscript((prev) => prev + final);
      }
      setInterimTranscript(interim);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const speakQuestion = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (questions.length > 0 && !loading) {
      speakQuestion(questions[currentIndex].question);
    }
  }, [currentIndex, loading, questions]);

  const startListening = () => {
    if (!recognitionRef.current) return;
    setFinalTranscript('');
    setInterimTranscript('');
    setIsListening(true);
    recognitionRef.current.start();
  };

  const stopListening = () => {
    if (!recognitionRef.current) return;
    recognitionRef.current.stop();
    setIsListening(false);
  };

  const handleNext = () => {
    const answerText = (finalTranscript + interimTranscript).trim();
    const updatedTranscripts = [...transcripts, answerText];
    setTranscripts(updatedTranscripts);
    setFinalTranscript('');
    setInterimTranscript('');

    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
    } else {
      handleSubmit(updatedTranscripts);
    }
  };

  const handleSubmit = async (finalTranscripts) => {
    setSubmitting(true);
    try {
      const responses = questions.map((q, idx) => ({
        question: q.question,
        transcript: finalTranscripts[idx] || '',
      }));
      const res = await api.post('/voice/submit', { targetRole, responses });
      setResult(res.data);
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
          Loading voice round...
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

  if (!SpeechRecognitionAPI) {
    return (
      <div className="min-h-screen bg-void">
        <Navbar />
        <div className="max-w-md mx-auto px-8 py-20 text-center">
          <p className="text-alert font-body mb-4">
            Speech recognition isn't supported in this browser. Please switch to Google Chrome or Microsoft Edge to use the voice round.
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="text-primary-light font-body hover:underline"
          >
            Back to dashboard
          </button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="min-h-screen bg-void">
        <Navbar />
        <div className="max-w-2xl mx-auto px-8 py-12">
          <span className="font-mono text-xs text-primary-light tracking-widest uppercase">
            Round 04 — Voice Results
          </span>
          <div className="glass-card rounded-2xl p-8 mt-3 mb-8 text-center">
            <h1 className="font-display font-extrabold text-5xl text-chalk mb-1">
              {result.averageScore}%
            </h1>
            <p className="text-slate font-body">average score across {questions.length} spoken answers</p>
          </div>

          <div className="space-y-3">
            {result.responses.map((r, idx) => (
              <div key={idx} className="glass-card rounded-xl p-4">
                <p className="font-body text-chalk mb-2">{r.question}</p>
                <p className="font-body text-sm text-slate italic mb-3">
                  "{r.transcript || '(no speech detected)'}"
                </p>
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-display font-bold text-primary-light">{r.score}%</span>
                  <span className="font-mono text-[10px] text-slate uppercase tracking-wider">
                    {r.fillerWordCount} filler word{r.fillerWordCount !== 1 ? 's' : ''}
                  </span>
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
  const displayTranscript = (finalTranscript + interimTranscript).trim();

  return (
    <div className="min-h-screen bg-void">
      <Navbar />
      <div className="max-w-2xl mx-auto px-8 py-12">
        <span className="font-mono text-xs text-primary-light tracking-widest uppercase">
          Round 04 — Voice &nbsp;·&nbsp; Question {currentIndex + 1} of {questions.length}
        </span>

        <div className="glass-card rounded-2xl p-8 mt-4">
          <div className="flex items-start justify-between gap-4 mb-6">
            <h2 className="font-display font-bold text-2xl text-chalk">
              {currentQuestion.question}
            </h2>
            <button
              onClick={() => speakQuestion(currentQuestion.question)}
              className={`flex-shrink-0 w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                isSpeaking ? 'border-primary bg-primary/20 animate-pulse' : 'border-white/10 hover:border-white/20'
              }`}
              title="Replay question"
            >
              🔊
            </button>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-4 min-h-[120px] mb-6">
            <p className="font-body text-sm text-chalk">
              {displayTranscript || (
                <span className="text-slate italic">Your spoken answer will appear here...</span>
              )}
            </p>
          </div>

          <div className="flex gap-3">
            {!isListening ? (
              <button
                onClick={startListening}
                className="flex-1 gradient-primary text-white font-body font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity"
              >
                🎙️ Start Speaking
              </button>
            ) : (
              <button
                onClick={stopListening}
                className="flex-1 bg-alert text-white font-body font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity animate-pulse"
              >
                ⏹ Stop Recording
              </button>
            )}
            <button
              onClick={handleNext}
              disabled={isListening || submitting || !displayTranscript.trim()}
              className="flex-1 bg-white/10 text-chalk font-body font-semibold py-3 rounded-xl hover:bg-white/15 transition-colors disabled:opacity-40"
            >
              {submitting
                ? 'Submitting...'
                : currentIndex < questions.length - 1
                ? 'Next question →'
                : 'Finish round'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceInterview;