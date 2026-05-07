import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom';
import { Trophy, Clock, CheckCircle, XCircle, ChevronRight, Share2, RefreshCcw, Home, Brain, Sparkles, AlertCircle } from 'lucide-react';
import { quizzesApi } from '../../api/quizzes.api';
import type { QuizSubmitResult } from '../../api/quizzes.api';
import type { Quiz } from '../../types';
import Skeleton from '../../components/ui/Skeleton';

interface LocationState {
  result: QuizSubmitResult;
}

const QuizResults: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const state = location.state as LocationState;
  const result = state?.result;

  useEffect(() => {
    const fetchQuiz = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await quizzesApi.get(id);
        setQuiz(data);
      } catch (err) {
        console.error('Failed to fetch quiz details:', err);
        setError('Could not load quiz information.');
      } finally {
        setLoading(false);
      }
    };

    if (!result) {
      navigate('/quizzes');
      return;
    }

    fetchQuiz();
  }, [id, result, navigate]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 space-y-8">
        <Skeleton className="h-64 w-full rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!result || error) {
    return (
      <div className="max-w-md mx-auto py-20 text-center space-y-6">
        <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto">
          <AlertCircle size={40} />
        </div>
        <h1 className="text-2xl font-bold text-near-black">Something went wrong</h1>
        <p className="text-muted">{error || 'Quiz results are missing.'}</p>
        <Link to="/quizzes" className="btn-primary inline-flex items-center gap-2">
          <Home size={18} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const percentage = Math.round((result.score / 100) * 100);
  const isPassed = result.passed;

  return (
    <div className="max-w-4xl mx-auto py-10 px-4 space-y-10 animate-fade-in">
      {/* ── HEADER HERO ── */}
      <section className={`relative overflow-hidden p-8 md:p-12 rounded-[40px] text-white shadow-xl ${isPassed ? 'bg-gradient-to-br from-green to-green-dark' : 'bg-gradient-to-br from-brand-amber to-orange-600'}`}>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full -ml-10 -mb-10 blur-2xl" />
        
        <div className="relative z-10 text-center space-y-6">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-white/20 backdrop-blur-md rounded-full border-4 border-white/30 mb-2">
            {isPassed ? <Trophy size={48} className="animate-bounce" /> : <Brain size={48} />}
          </div>
          
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-black font-heading tracking-tight">
              {isPassed ? 'Mission Accomplished!' : 'Good Effort!'}
            </h1>
            <p className="text-xl text-white/90 font-medium max-w-lg mx-auto">
              {isPassed 
                ? "You've mastered this topic. Lumi is impressed!" 
                : "You're getting there! A bit more practice and you'll be a pro."}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <button className="px-6 py-3 bg-white text-near-black font-bold rounded-2xl shadow-lg hover:scale-105 transition-transform flex items-center gap-2">
              <Share2 size={18} /> Share Success
            </button>
            <Link to={`/quizzes/${id}/take`} className="px-6 py-3 bg-black/20 backdrop-blur-md text-white font-bold rounded-2xl border border-white/30 hover:bg-black/30 transition-all flex items-center gap-2">
              <RefreshCcw size={18} /> Try Again
            </Link>
          </div>
        </div>
      </section>

      {/* ── QUICK STATS ── */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-border shadow-card flex items-center gap-5">
          <div className="w-14 h-14 bg-pale text-near-black rounded-2xl flex items-center justify-center">
            <Trophy size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-muted uppercase tracking-wider">Score</p>
            <p className="text-2xl font-black text-near-black">{result.score}%</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border border-border shadow-card flex items-center gap-5">
          <div className="w-14 h-14 bg-green-100 text-green rounded-2xl flex items-center justify-center">
            <CheckCircle size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-muted uppercase tracking-wider">Correct</p>
            <p className="text-2xl font-black text-near-black">{result.correct_count} / {result.total_count}</p>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border border-border shadow-card flex items-center gap-5">
          <div className="w-14 h-14 bg-amber-100 text-amber rounded-2xl flex items-center justify-center">
            <Clock size={28} />
          </div>
          <div>
            <p className="text-sm font-bold text-muted uppercase tracking-wider">Time</p>
            <p className="text-2xl font-black text-near-black">
              {Math.floor(result.time_taken_seconds / 60)}m {result.time_taken_seconds % 60}s
            </p>
          </div>
        </div>
      </section>

      {/* ── LUMI INSIGHT ── */}
      {result.insight && (
        <section className="bg-pale p-8 rounded-[32px] border-2 border-green/20 relative overflow-hidden">
          <Sparkles className="absolute top-4 right-4 text-green/20" size={64} />
          <div className="flex flex-col md:flex-row gap-6 items-start relative z-10">
            <div className="w-16 h-16 bg-green rounded-2xl shadow-lg flex items-center justify-center shrink-0">
              <Brain size={32} className="text-white" />
            </div>
            <div className="space-y-3">
              <h3 className="text-xl font-bold text-near-black font-heading">Lumi's Feedback</h3>
              <p className="text-near-black/80 leading-relaxed text-lg italic">
                "{result.insight}"
              </p>
            </div>
          </div>
        </section>
      )}

      {/* ── DETAILED RESULTS ── */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-near-black font-heading px-2">Review Answers</h2>
        <div className="space-y-4">
          {result.results.map((res, idx) => (
            <div key={idx} className="bg-white rounded-3xl border border-border shadow-sm overflow-hidden transition-all hover:shadow-md">
              <div className="p-6 md:p-8 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-muted uppercase tracking-widest">Question {idx + 1}</span>
                    <h4 className="text-lg font-bold text-near-black leading-tight">{res.question}</h4>
                  </div>
                  {res.is_correct 
                    ? <CheckCircle size={28} className="text-green shrink-0" /> 
                    : <XCircle size={28} className="text-red-500 shrink-0" />
                  }
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className={`p-4 rounded-2xl border ${res.is_correct ? 'bg-green/5 border-green/20' : 'bg-red-50 border-red-100'}`}>
                    <p className="text-xs font-bold text-muted uppercase mb-1">Your Answer</p>
                    <p className={`font-bold ${res.is_correct ? 'text-green' : 'text-red-500'}`}>
                      {quiz?.questions[idx]?.options[res.selected] || 'No answer'}
                    </p>
                  </div>
                  {!res.is_correct && (
                    <div className="p-4 rounded-2xl bg-green/5 border border-green/20">
                      <p className="text-xs font-bold text-muted uppercase mb-1">Correct Answer</p>
                      <p className="font-bold text-green">
                        {quiz?.questions[idx]?.options[res.correct]}
                      </p>
                    </div>
                  )}
                </div>

                {res.explanation && (
                  <div className="p-4 bg-pale rounded-2xl border border-border/50 text-sm">
                    <p className="font-bold text-near-black mb-1 flex items-center gap-2">
                      <Brain size={14} /> Explanation
                    </p>
                    <p className="text-muted leading-relaxed">{res.explanation}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ACTIONS ── */}
      <footer className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-border">
        <Link to="/quizzes" className="flex-1 px-8 py-4 bg-white text-near-black font-bold rounded-2xl border border-border shadow-sm hover:bg-pale transition-all text-center">
          Back to Quizzes
        </Link>
        <Link to="/dashboard" className="flex-1 px-8 py-4 bg-near-black text-white font-bold rounded-2xl shadow-xl hover:scale-[1.02] transition-all text-center">
          Go to Dashboard
        </Link>
      </footer>
    </div>
  );
};

export default QuizResults;
